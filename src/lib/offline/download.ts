import { createClient } from "@/lib/supabase/client";
import type { Book, Chapter } from "@/types/database";
import { saveChapter } from "./db";

export async function fetchChapterFile(pdfPath: string): Promise<Blob> {
  const { data, error } = await createClient().storage.from("chapters").download(pdfPath);
  if (error) throw error;
  return data;
}

export async function downloadChapter(book: Book, chapter: Chapter) {
  if (!chapter.pdf_path) throw new Error("Chapter has no file");
  const file = await fetchChapterFile(chapter.pdf_path);
  // Ask the browser not to evict downloads when space runs low.
  void navigator.storage?.persist?.();
  await saveChapter(
    {
      id: chapter.id,
      chapterNo: chapter.chapter_no,
      title: chapter.title,
      pageStart: chapter.page_start,
      bookTitle: book.title,
      standard: book.standard,
      subject: book.subject,
      term: book.term,
      medium: book.medium,
      bytes: file.size,
      savedAt: Date.now(),
    },
    file,
  );
}
