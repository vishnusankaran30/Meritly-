/**
 * Chapter processing, run in the admin's browser: OCR takes minutes, longer than a
 * serverless function may run. The tab must stay open until it finishes.
 */
import type { PDFDocumentProxy } from "pdfjs-dist";
import { chunkPage } from "@/lib/content/chunk";
import { needsOcr } from "@/lib/content/text-quality";
import type { Medium } from "@/lib/constants";
import { openPdf } from "@/lib/pdf/pdfjs";
import { createClient } from "@/lib/supabase/client";
import type { Chapter, ChapterStatus } from "@/types/database";

type Progress = (message: string) => void;

async function setStatus(
  id: string,
  status: ChapterStatus,
  detail: string | null = null,
  extra: Partial<Chapter> = {},
) {
  const { error } = await createClient()
    .from("chapters")
    .update({ ...extra, status, status_detail: detail })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

async function extractText(pdf: PDFDocumentProxy, index: number) {
  const content = await (await pdf.getPage(index)).getTextContent();
  return content.items
    .map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : "") : ""))
    .join("");
}

/** Renders a page at roughly 200 DPI for OCR. */
async function renderForOcr(pdf: PDFDocumentProxy, index: number) {
  const page = await pdf.getPage(index);
  const viewport = page.getViewport({ scale: 1800 / page.getViewport({ scale: 1 }).width });
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvas, viewport }).promise;
  return canvas;
}

async function embedChapter(chapterId: string, onProgress: Progress) {
  await setStatus(chapterId, "embedding");
  for (;;) {
    const response = await fetch("/api/admin/embed", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chapterId }),
    });
    const body = await response.json().catch(() => ({}));
    if (response.status === 503) {
      await setStatus(chapterId, "text_ready", "Add VOYAGE_API_KEY, then Re-process.");
      return;
    }
    if (response.status === 429) {
      onProgress("Waiting for the embedding rate limit…");
      await new Promise((resolve) => setTimeout(resolve, body.retryAfter * 1000));
      continue;
    }
    if (!response.ok) throw new Error(body.error ?? "Embedding failed");
    if (body.remaining === 0) break;
    onProgress(`Creating embeddings: ${body.remaining} chunks left`);
  }
  await setStatus(chapterId, "ready");
}

export async function processChapter(options: {
  chapterId: string;
  medium: Medium;
  pageStart: number;
  file: Blob;
  forceOcr: boolean;
  onProgress: Progress;
}) {
  const { chapterId, medium, pageStart, file, forceOcr, onProgress } = options;
  const supabase = createClient();
  let pdf: PDFDocumentProxy | undefined;
  try {
    await setStatus(chapterId, "extracting");
    pdf = await openPdf(file);
    const pages: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      onProgress(`Reading page ${i} of ${pdf.numPages}`);
      pages.push(await extractText(pdf, i));
    }

    const toOcr = pages.flatMap((text, i) => (forceOcr || needsOcr(text, medium) ? [i] : []));
    if (toOcr.length > 0) {
      await setStatus(chapterId, "needs_ocr", `${toOcr.length} page(s) need OCR`);
      onProgress("Loading the Tamil + English OCR engine…");
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker(["tam", "eng"]);
      try {
        await setStatus(chapterId, "ocr", `${toOcr.length} page(s)`);
        for (const [done, i] of toOcr.entries()) {
          onProgress(`OCR: page ${i + 1} (${done + 1} of ${toOcr.length})`);
          const canvas = await renderForOcr(pdf, i + 1);
          pages[i] = (await worker.recognize(canvas)).data.text;
          canvas.width = canvas.height = 0;
        }
      } finally {
        await worker.terminate();
      }
    }

    await setStatus(chapterId, "chunking");
    const rows = pages.flatMap((text, i) =>
      chunkPage(text).map((chunk) => ({
        chapter_id: chapterId,
        page_no: pageStart + i,
        text: chunk,
      })),
    );
    if (rows.length === 0) throw new Error("No text was found in this PDF.");
    const removed = await supabase.from("chunks").delete().eq("chapter_id", chapterId);
    if (removed.error) throw new Error(removed.error.message);
    for (let i = 0; i < rows.length; i += 50) {
      onProgress(`Saving text: ${i} of ${rows.length} chunks`);
      const { error } = await supabase.from("chunks").insert(rows.slice(i, i + 50));
      if (error) throw new Error(error.message);
    }
    await setStatus(chapterId, "chunking", null, {
      page_end: pageStart + pdf.numPages - 1,
      ocr_pages: toOcr.map((i) => pageStart + i),
    });

    await embedChapter(chapterId, onProgress);
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause);
    await setStatus(chapterId, "failed", message.slice(0, 300)).catch(console.error);
    throw cause;
  } finally {
    void pdf?.loadingTask.destroy();
  }
}
