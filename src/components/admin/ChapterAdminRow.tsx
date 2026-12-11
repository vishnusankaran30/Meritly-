"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Chapter, ChapterStatus } from "@/types/database";

const STATUS: Record<ChapterStatus, string> = {
  uploading: "Uploading",
  extracting: "Reading text",
  needs_ocr: "Needs OCR",
  ocr: "Running OCR",
  chunking: "Saving text",
  embedding: "Creating embeddings",
  text_ready: "Text saved, no embeddings",
  ready: "Ready",
  failed: "Failed",
};

interface Props {
  chapter: Chapter;
  busy: boolean;
  onReprocess: (forceOcr: boolean) => void;
  onDelete: () => void;
}

export function ChapterAdminRow({ chapter, busy, onReprocess, onDelete }: Props) {
  const [text, setText] = useState<{ id: number; page_no: number; text: string }[] | null>(null);

  async function toggleText() {
    if (text) return setText(null);
    const { data, error } = await createClient()
      .from("chunks")
      .select("id, page_no, text")
      .eq("chapter_id", chapter.id)
      .order("page_no")
      .order("id");
    if (error) console.error(error.message);
    setText(data ?? []);
  }

  const tone =
    chapter.status === "ready"
      ? "bg-success-bg text-success"
      : chapter.status === "failed"
        ? "bg-error-bg text-error"
        : "bg-tint";
  const action = "min-h-11 text-sm text-secondary underline disabled:opacity-50";

  return (
    <li className="flex flex-col gap-1 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">
          {chapter.chapter_no}. {chapter.title}
        </span>
        <span className={`rounded-control px-2 py-1 text-xs font-medium ${tone}`}>
          {STATUS[chapter.status]}
        </span>
      </div>
      <p className="text-xs text-muted">
        pg {chapter.page_start}
        {chapter.page_end && `–${chapter.page_end}`} · {Number(chapter.size_mb ?? 0)} MB
        {chapter.ocr_pages.length > 0 && ` · OCR on ${chapter.ocr_pages.length} page(s)`}
        {chapter.status_detail && ` · ${chapter.status_detail}`}
      </p>
      <div className="flex flex-wrap gap-4">
        <button type="button" className={action} onClick={toggleText} aria-expanded={text !== null}>
          {text ? "Hide text" : "View text"}
        </button>
        <button type="button" className={action} disabled={busy} onClick={() => onReprocess(false)}>
          Re-process
        </button>
        <button type="button" className={action} disabled={busy} onClick={() => onReprocess(true)}>
          Re-process with OCR
        </button>
        <button type="button" className={action} disabled={busy} onClick={onDelete}>
          Delete
        </button>
      </div>
      {text && (
        <div className="max-h-80 overflow-y-auto rounded-control border border-border p-3 text-sm">
          {text.length === 0 && <p>No text saved.</p>}
          {text.map((chunk) => (
            <div key={chunk.id} className="mb-3">
              <p className="text-xs font-semibold">pg {chunk.page_no}</p>
              <p className="whitespace-pre-wrap">{chunk.text}</p>
            </div>
          ))}
        </div>
      )}
    </li>
  );
}
