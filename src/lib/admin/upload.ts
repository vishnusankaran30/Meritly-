import { bookTitle } from "@/lib/books";
import type { Medium } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Chapter } from "@/types/database";

export type ChapterInput = {
  standard: number;
  subject: string;
  term: number;
  medium: Medium;
  chapterNo: number;
  title: string;
  pageStart: number;
  file: File;
};

/** Finds or creates the book and chapter, then stores the PDF. */
export async function uploadChapter(
  input: ChapterInput,
  confirmReplace: (existing: Chapter) => boolean,
): Promise<Chapter | null> {
  const supabase = createClient();
  const { standard, subject, term, medium } = input;
  const key = { standard, subject, term, medium, title: bookTitle(standard, subject) };

  const found = await supabase.from("books").select("id").match(key).maybeSingle();
  if (found.error) throw new Error(found.error.message);
  let bookId = found.data?.id;
  if (!bookId) {
    const created = await supabase.from("books").insert(key).select("id").single();
    if (created.error) throw new Error(created.error.message);
    bookId = created.data.id;
  }

  const existing = await supabase
    .from("chapters")
    .select("*")
    .match({ book_id: bookId, chapter_no: input.chapterNo })
    .maybeSingle();
  if (existing.error) throw new Error(existing.error.message);
  if (existing.data && !confirmReplace(existing.data)) return null;

  const details = { title: input.title, page_start: input.pageStart };
  const row = existing.data
    ? await supabase.from("chapters").update(details).eq("id", existing.data.id).select().single()
    : await supabase
        .from("chapters")
        .insert({ ...details, book_id: bookId, chapter_no: input.chapterNo })
        .select()
        .single();
  if (row.error) throw new Error(row.error.message);

  // A new path on every upload, so no cache can serve the previous file.
  const path = `${row.data.id}/${Date.now()}.pdf`;
  const stored = await supabase.storage
    .from("chapters")
    .upload(path, input.file, { contentType: "application/pdf" });
  if (stored.error) throw new Error(stored.error.message);

  const saved = await supabase
    .from("chapters")
    .update({ pdf_path: path, size_mb: Number((input.file.size / 1024 / 1024).toFixed(2)) })
    .eq("id", row.data.id)
    .select()
    .single();
  if (saved.error) throw new Error(saved.error.message);

  if (existing.data?.pdf_path) {
    await supabase.storage.from("chapters").remove([existing.data.pdf_path]);
  }
  return saved.data;
}

export async function deleteChapter(chapter: Chapter) {
  const supabase = createClient();
  const { error } = await supabase.from("chapters").delete().eq("id", chapter.id);
  if (error) throw new Error(error.message);
  if (chapter.pdf_path) await supabase.storage.from("chapters").remove([chapter.pdf_path]);
}
