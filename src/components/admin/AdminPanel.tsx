"use client";

import { useCallback, useEffect, useState } from "react";
import { processChapter } from "@/lib/admin/process";
import { deleteChapter, uploadChapter, type ChapterInput } from "@/lib/admin/upload";
import { compareBooks, termLabel } from "@/lib/books";
import { fetchChapterFile } from "@/lib/offline/download";
import { createClient } from "@/lib/supabase/client";
import type { Book, Chapter } from "@/types/database";
import { ChapterAdminRow } from "./ChapterAdminRow";
import { UploadForm } from "./UploadForm";

type BookWithChapters = Book & { chapters: Chapter[] };

export function AdminPanel() {
  const [books, setBooks] = useState<BookWithChapters[]>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = progress !== null;

  const refresh = useCallback(async () => {
    const { data, error } = await createClient().from("books").select("*, chapters(*)");
    if (error) setError(`Could not load chapters: ${error.message}`);
    else setBooks(data.sort(compareBooks));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the fetch resolves
    void refresh();
  }, [refresh]);

  // Closing the tab would stop processing half way.
  useEffect(() => {
    if (!busy) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  /** Runs one job at a time and keeps the list's statuses current. */
  async function run(job: (report: (message: string) => void) => Promise<void>) {
    setError(null);
    setProgress("Starting…");
    const timer = setInterval(() => void refresh(), 4000);
    try {
      await job(setProgress);
      return true;
    } catch (cause) {
      console.error(cause);
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
      return false;
    } finally {
      clearInterval(timer);
      setProgress(null);
      await refresh();
    }
  }

  const upload = (input: ChapterInput, forceOcr: boolean) =>
    run(async (report) => {
      report("Uploading the PDF…");
      const chapter = await uploadChapter(input, () =>
        window.confirm(`Chapter ${input.chapterNo} already exists. Replace it?`),
      );
      if (!chapter) return;
      await processChapter({
        chapterId: chapter.id,
        medium: input.medium,
        pageStart: input.pageStart,
        file: input.file,
        forceOcr,
        onProgress: report,
      });
    });

  const reprocess = (book: Book, chapter: Chapter, forceOcr: boolean) =>
    run(async (report) => {
      if (!chapter.pdf_path) throw new Error("This chapter has no PDF. Upload it again.");
      report("Downloading the PDF…");
      await processChapter({
        chapterId: chapter.id,
        medium: book.medium,
        pageStart: chapter.page_start,
        file: await fetchChapterFile(chapter.pdf_path),
        forceOcr,
        onProgress: report,
      });
    });

  return (
    <div className="flex flex-col gap-4">
      {progress && (
        <p role="status" className="rounded-card bg-tint p-3 text-sm font-medium">
          {progress} <span className="font-normal">Keep this tab open.</span>
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-card bg-error-bg p-3 text-sm text-error">
          {error}
        </p>
      )}
      <UploadForm busy={busy} onSubmit={upload} />

      {books
        .filter((book) => book.chapters.length > 0)
        .map((book) => (
          <section key={book.id} className="card">
            <h2 className="font-semibold">
              {book.title} · {termLabel(book.term)} · {book.medium}
            </h2>
            <ul className="divide-y divide-border">
              {[...book.chapters]
                .sort((a, b) => a.chapter_no - b.chapter_no)
                .map((chapter) => (
                  <ChapterAdminRow
                    key={chapter.id}
                    chapter={chapter}
                    busy={busy}
                    onReprocess={(forceOcr) => void reprocess(book, chapter, forceOcr)}
                    onDelete={() => {
                      if (window.confirm(`Delete "${chapter.title}" and its text?`)) {
                        void run(() => deleteChapter(chapter));
                      }
                    }}
                  />
                ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
