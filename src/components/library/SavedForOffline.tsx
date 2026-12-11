"use client";

import Link from "next/link";
import { formatMb } from "@/lib/books";
import { totalMb, useSavedChapters } from "@/lib/offline/use-saved";
import { SourceLine } from "./SourceLine";

/** Home section listing downloaded chapters. */
export function SavedForOffline() {
  const saved = useSavedChapters();

  return (
    <section className="card flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold">Saved for offline</h2>
        {saved && saved.length > 0 && (
          <span className="text-xs text-muted">{formatMb(totalMb(saved))}</span>
        )}
      </div>

      {saved === null && <p className="text-sm text-muted">Loading…</p>}
      {saved?.length === 0 && (
        <p className="text-sm text-muted">No chapters saved yet. Add one to read without internet.</p>
      )}
      {saved && saved.length > 0 && (
        <>
          <ul className="divide-y divide-border">
            {saved.map((item) => (
              <li key={item.id}>
                <a href={`/read?id=${item.id}`} className="block py-2">
                  <span className="block text-sm font-medium">{item.title}</span>
                  <span className="text-xs text-muted">{item.bookTitle}</span>
                </a>
              </li>
            ))}
          </ul>
          <SourceLine />
        </>
      )}

      <Link href="/library" className="btn-outline">
        Add chapter
      </Link>
    </section>
  );
}
