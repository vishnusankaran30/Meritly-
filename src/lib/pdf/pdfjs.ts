import type * as PdfJs from "pdfjs-dist";

let loading: Promise<typeof PdfJs> | null = null;

/**
 * Loads PDF.js from /pdfjs (see scripts/copy-pdfjs.mjs) rather than bundling it:
 * the URLs are stable, so the service worker can precache them for offline reading.
 */
function loadPdfjs() {
  loading ??= (async () => {
    const url = "/pdfjs/pdf.min.mjs";
    const pdfjs: typeof PdfJs = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url);
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
    return pdfjs;
  })().catch((error) => {
    loading = null; // allow a retry
    throw error;
  });
  return loading;
}

export async function openPdf(data: Blob) {
  const pdfjs = await loadPdfjs();
  const task = pdfjs.getDocument({
    data: new Uint8Array(await data.arrayBuffer()),
    wasmUrl: "/pdfjs/wasm/",
    standardFontDataUrl: "/pdfjs/standard_fonts/",
    cMapUrl: "/pdfjs/cmaps/",
    iccUrl: "/pdfjs/iccs/",
  });
  // Free it with pdf.loadingTask.destroy().
  return task.promise;
}
