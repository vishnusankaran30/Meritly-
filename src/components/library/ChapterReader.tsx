"use client";

import Link from "next/link";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import { getSaved, getSavedFile } from "@/lib/offline/db";
import { fetchChapterFile } from "@/lib/offline/download";
import { openPdf } from "@/lib/pdf/pdfjs";
import { createClient } from "@/lib/supabase/client";
import { PdfPage } from "./PdfPage";
import { SourceLine } from "./SourceLine";

type Opened = {
  pdf: PDFDocumentProxy;
  title: string;
  book: string;
  pageStart: number;
  ratio: number;
};

/** Reads the downloaded copy if there is one, otherwise fetches from storage. */
async function loadChapter(id: string): Promise<Opened> {
  const [meta, savedFile] = await Promise.all([getSaved(id), getSavedFile(id)]);
  let info = meta && { title: meta.title, book: meta.bookTitle, pageStart: meta.pageStart };
  let file = savedFile;

  if (!info || !file) {
    const { data, error } = await createClient()
      .from("chapters")
      .select("title, page_start, pdf_path, books(title)")
      .eq("id", id)
      .single();
    if (error) throw error;
    if (!data.pdf_path) throw new Error("Chapter has no file");
    info = { title: data.title, book: data.books?.title ?? "", pageStart: data.page_start };
    file = await fetchChapterFile(data.pdf_path);
  }

  const pdf = await openPdf(file);
  const first = (await pdf.getPage(1)).getViewport({ scale: 1 });
  return { ...info, pdf, ratio: first.height / first.width };
}

export function ChapterReader() {
  const [opened, setOpened] = useState<Opened | null>(null);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Read from the address bar: the same cached HTML serves every chapter offline.
    const id = new URLSearchParams(window.location.search).get("id");
    let active = true;
    let pdf: PDFDocumentProxy | undefined;
    (async () => {
      if (!id) throw new Error("No chapter chosen");
      const result = await loadChapter(id);
      pdf = result.pdf;
      if (!active) return void pdf.loadingTask.destroy();
      setOpened(result);
      setPage(result.pageStart);
    })().catch((error) => {
      console.error("Opening chapter failed", error);
      if (active) setFailed(true);
    });
    return () => {
      active = false;
      void pdf?.loadingTask.destroy();
    };
  }, []);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.floor(entry.contentRect.width)),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <article className="flex flex-col gap-3">
      <header className="sticky top-[calc(env(safe-area-inset-top)+3.75rem)] z-[5] flex items-center gap-3 border-b border-border bg-page py-2 md:top-0">
        <Link href="/library" className="btn-outline" aria-label="Back to library">
          ←
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold">{opened?.title ?? "Chapter"}</h1>
          <p className="truncate text-xs text-muted">{opened?.book}</p>
        </div>
        {page !== null && <span className="text-sm">pg {page}</span>}
      </header>

      {failed && (
        <p role="alert" className="rounded-card bg-error-bg p-3 text-sm text-error">
          We could not open this chapter. If you are offline, only saved chapters can be opened.
        </p>
      )}
      {!failed && !opened && <p className="text-sm text-muted">Opening chapter…</p>}

      <div ref={container} className="flex flex-col gap-3">
        {opened &&
          width > 0 &&
          Array.from({ length: opened.pdf.numPages }, (_, i) => (
            <PdfPage
              key={i}
              pdf={opened.pdf}
              index={i + 1}
              printedPage={opened.pageStart + i}
              width={width}
              ratio={opened.ratio}
              onVisible={setPage}
            />
          ))}
      </div>
      <SourceLine />
    </article>
  );
}
