"use client";

import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";

interface Props {
  pdf: PDFDocumentProxy;
  index: number; // 1-based position in the PDF
  printedPage: number;
  width: number;
  /** Height/width of the first page, used to reserve space before rendering. */
  ratio: number;
  onVisible: (printedPage: number) => void;
}

/** A page that renders only when near the screen, to keep memory low on phones. */
export function PdfPage({ pdf, index, printedPage, width, ratio, onVisible }: Props) {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = holder.current;
    if (!element) return;
    const nearby = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "800px 0px",
    });
    // A thin band across the middle of the screen decides the current page.
    const current = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && onVisible(printedPage),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    nearby.observe(element);
    current.observe(element);
    return () => {
      nearby.disconnect();
      current.disconnect();
    };
  }, [onVisible, printedPage]);

  useEffect(() => {
    const target = canvas.current;
    if (!near || !target) return;
    let cancelled = false;
    let task: RenderTask | undefined;
    (async () => {
      const page = await pdf.getPage(index);
      if (cancelled) return;
      const scale = width / page.getViewport({ scale: 1 }).width;
      const viewport = page.getViewport({ scale: scale * Math.min(window.devicePixelRatio, 2) });
      target.width = viewport.width;
      target.height = viewport.height;
      task = page.render({ canvas: target, viewport });
      await task.promise;
    })().catch((error) => {
      if (error?.name !== "RenderingCancelledException") console.error(error);
    });
    return () => {
      cancelled = true;
      task?.cancel();
      target.width = target.height = 0; // free the bitmap
    };
  }, [pdf, index, width, near]);

  return (
    <div
      ref={holder}
      data-page={printedPage}
      className="relative overflow-hidden rounded-card border border-border"
      style={{ minHeight: width * ratio }}
    >
      <canvas ref={canvas} className="block h-auto w-full" aria-label={`Page ${printedPage}`} role="img" />
    </div>
  );
}
