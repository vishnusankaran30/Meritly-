"use client";

import { useState, type FormEvent } from "react";
import { STANDARDS, SUBJECTS, TERMS } from "@/lib/books";
import { isMedium, MEDIUMS } from "@/lib/constants";
import type { ChapterInput } from "@/lib/admin/upload";

interface Props {
  busy: boolean;
  onSubmit: (input: ChapterInput, forceOcr: boolean) => Promise<boolean>;
}

export function UploadForm({ busy, onSubmit }: Props) {
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const medium = text("medium");
    const file = data.get("file");
    if (!isMedium(medium) || !(file instanceof File) || file.size === 0) {
      return setError("Choose a medium and a PDF file.");
    }
    if (file.size > 50 * 1024 * 1024) return setError("The PDF must be 50 MB or smaller.");
    setError(null);

    const ok = await onSubmit(
      {
        medium,
        file,
        standard: Number(text("standard")),
        subject: text("subject"),
        term: Number(text("term")),
        chapterNo: Number(text("chapterNo")),
        title: text("title"),
        pageStart: Number(text("pageStart")),
      },
      data.get("forceOcr") === "on",
    );
    // Keep the book fields: the next upload is usually the next chapter.
    if (ok) {
      for (const name of ["chapterNo", "title", "pageStart", "file"]) {
        (form.elements.namedItem(name) as HTMLInputElement).value = "";
      }
    }
  }

  const field = "flex flex-col gap-1 text-sm font-medium";

  return (
    <form onSubmit={submit} className="card grid gap-3 sm:grid-cols-2">
      <h2 className="font-semibold sm:col-span-2">Upload a chapter</h2>
      <label className={field}>
        Standard
        <select name="standard" className="input" required>
          {STANDARDS.map((n) => (
            <option key={n} value={n}>
              {n}th
            </option>
          ))}
        </select>
      </label>
      <label className={field}>
        Subject
        <input name="subject" className="input" list="subjects" maxLength={80} required />
        <datalist id="subjects">
          {SUBJECTS.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </label>
      <label className={field}>
        Term
        <select name="term" className="input">
          {TERMS.map((term) => (
            <option key={term.value} value={term.value}>
              {term.label}
            </option>
          ))}
        </select>
      </label>
      <label className={field}>
        Medium
        <select name="medium" className="input">
          {MEDIUMS.map((medium) => (
            <option key={medium.value} value={medium.value}>
              {medium.label}
            </option>
          ))}
        </select>
      </label>
      <label className={field}>
        Chapter number
        <input name="chapterNo" type="number" min={1} className="input" required />
      </label>
      <label className={field}>
        Printed page number of the PDF&apos;s first page
        <input name="pageStart" type="number" min={1} className="input" required />
      </label>
      <label className={`${field} sm:col-span-2`}>
        Chapter title
        <input name="title" className="input" maxLength={200} required />
      </label>
      <label className={`${field} sm:col-span-2`}>
        Chapter PDF (up to 50 MB)
        <input name="file" type="file" accept="application/pdf" className="input py-2" required />
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm sm:col-span-2">
        <input name="forceOcr" type="checkbox" className="size-4" />
        OCR every page (use if the extracted text looks wrong)
      </label>
      {error && (
        <p role="alert" className="rounded-control bg-error-bg p-3 text-sm text-error sm:col-span-2">
          {error}
        </p>
      )}
      <button type="submit" className="btn-primary sm:col-span-2" disabled={busy}>
        {busy ? "Working…" : "Upload and process"}
      </button>
    </form>
  );
}
