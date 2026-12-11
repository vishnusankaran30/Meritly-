"use client";

import { useEffect, useState } from "react";
import { compareBooks, formatMb, STANDARDS, termLabel } from "@/lib/books";
import { MEDIUMS, type Medium } from "@/lib/constants";
import { totalMb, useSavedChapters } from "@/lib/offline/use-saved";
import { createClient } from "@/lib/supabase/client";
import type { Book, Chapter } from "@/types/database";
import { ChapterRow } from "./ChapterRow";
import { SourceLine } from "./SourceLine";

type BookWithChapters = Book & { chapters: Chapter[] };

function Chips<T extends string | number>({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  selected: T | null;
  onSelect: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={selected === option.value}
          onClick={() => onSelect(option.value)}
          className="min-h-11 rounded-control border border-border px-3 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function LibraryBrowser({ defaultMedium }: { defaultMedium: Medium }) {
  // undefined = loading, null = could not reach the server.
  const [books, setBooks] = useState<BookWithChapters[] | null | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  const [medium, setMedium] = useState<Medium>(defaultMedium);
  const [standard, setStandard] = useState<number | null>(null);
  const [subject, setSubject] = useState<string | null>(null);
  const saved = useSavedChapters();

  useEffect(() => {
    let active = true;
    (async () => {
      // Known offline: show downloads at once instead of waiting for requests to fail.
      if (!navigator.onLine) return null;
      const { data, error } = await createClient().from("books").select("*, chapters(*)");
      if (error) console.error("Loading the library failed:", error.message);
      return error ? null : data;
    })().then((result) => {
      if (active) setBooks(result);
    });
    return () => {
      active = false;
    };
  }, [attempt]);

  const savedIds = new Set(saved?.map((item) => item.id));
  const savedBytes = saved ? totalMb(saved) : 0;

  const storageLine = (
    <p className="rounded-card bg-tint p-3 text-sm">
      Saved on phone: <strong>{formatMb(savedBytes)}</strong> · read offline
    </p>
  );

  if (books === undefined) {
    return <p className="text-sm text-muted">Loading the library…</p>;
  }

  if (books === null) {
    return (
      <div className="flex flex-col gap-3">
        <p className="card text-sm">
          You seem to be offline. Your saved chapters are listed below.
        </p>
        {storageLine}
        <ul className="card divide-y divide-border">
          {saved?.map((item) => (
            <ChapterRow
              key={item.id}
              chapterId={item.id}
              chapterNo={item.chapterNo}
              title={`${item.title} (${item.bookTitle})`}
              sizeMb={item.bytes / 1024 / 1024}
              saved
            />
          ))}
          {saved?.length === 0 && <li className="py-2 text-sm text-muted">Nothing saved yet.</li>}
        </ul>
        <SourceLine />
        <button
          type="button"
          className="btn-outline"
          onClick={() => {
            setBooks(undefined);
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  // Only chapters whose PDF finished uploading can be offered.
  const inMedium = books.filter(
    (book) => book.medium === medium && book.chapters.some((chapter) => chapter.pdf_path),
  );
  const standards = STANDARDS.filter((n) => inMedium.some((book) => book.standard === n));
  const activeStandard = standards.find((n) => n === standard) ?? standards[0] ?? null;
  const inStandard = inMedium.filter((book) => book.standard === activeStandard).sort(compareBooks);
  const subjects = [...new Set(inStandard.map((book) => book.subject))];
  const activeSubject = subjects.find((name) => name === subject) ?? subjects[0] ?? null;

  return (
    <div className="flex flex-col gap-4">
      <Chips label="Medium" options={MEDIUMS} selected={medium} onSelect={setMedium} />
      {standards.length === 0 ? (
        <p className="card text-sm">
          No chapters in this medium yet. Try the other medium, or check back soon.
        </p>
      ) : (
        <>
          <Chips
            label="Standard"
            options={standards.map((n) => ({ value: n, label: `${n}th` }))}
            selected={activeStandard}
            onSelect={setStandard}
          />
          <Chips
            label="Subject"
            options={subjects.map((name) => ({ value: name, label: name }))}
            selected={activeSubject}
            onSelect={setSubject}
          />
        </>
      )}

      {storageLine}

      {inStandard
        .filter((book) => book.subject === activeSubject)
        .map((book) => (
          <section key={book.id} className="card">
            <h2 className="font-semibold">
              {book.title}
              {book.term > 0 && ` · ${termLabel(book.term)}`}
            </h2>
            <SourceLine />
            <ul className="mt-2 divide-y divide-border">
              {book.chapters
                .filter((chapter) => chapter.pdf_path)
                .sort((a, b) => a.chapter_no - b.chapter_no)
                .map((chapter) => (
                  <ChapterRow
                    key={chapter.id}
                    chapterId={chapter.id}
                    chapterNo={chapter.chapter_no}
                    title={chapter.title}
                    sizeMb={Number(chapter.size_mb ?? 0)}
                    saved={savedIds.has(chapter.id)}
                    source={{ book, chapter }}
                  />
                ))}
            </ul>
          </section>
        ))}
    </div>
  );
}
