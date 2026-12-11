"use client";

import { useState } from "react";
import { formatMb } from "@/lib/books";
import { removeChapter } from "@/lib/offline/db";
import { downloadChapter } from "@/lib/offline/download";
import type { Book, Chapter } from "@/types/database";

interface Props {
  chapterId: string;
  chapterNo: number;
  title: string;
  sizeMb: number;
  saved: boolean;
  /** Missing when offline: only saved chapters are listed then. */
  source?: { book: Book; chapter: Chapter };
}

/** One chapter with its Get / Saved / Remove controls. */
export function ChapterRow({ chapterId, chapterNo, title, sizeMb, saved, source }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>, failure: string) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      console.error(cause);
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="flex flex-col gap-1 py-2">
      <div className="flex items-center gap-3">
        {/* A full page load (not <Link>), so the cached reader opens offline. */}
        <a href={`/read?id=${chapterId}`} className="min-w-0 flex-1 py-2">
          <span className="block text-sm font-medium">
            {chapterNo}. {title}
          </span>
          <span className="text-xs text-muted">{formatMb(sizeMb)}</span>
        </a>
        {saved ? (
          <div className="flex items-center gap-2">
            <span className="rounded-control bg-success-bg px-2 py-1 text-xs font-medium text-success">
              Saved
            </span>
            <button
              type="button"
              className="min-h-11 text-sm text-secondary underline disabled:opacity-60"
              disabled={busy}
              aria-label={`Remove ${title} from this device`}
              onClick={() => run(() => removeChapter(chapterId), "Could not remove it.")}
            >
              Remove
            </button>
          </div>
        ) : (
          source && (
            <button
              type="button"
              className="btn-outline"
              disabled={busy}
              aria-label={`Get ${title}`}
              onClick={() =>
                run(
                  () => downloadChapter(source.book, source.chapter),
                  "Download failed. Check your connection and free space.",
                )
              }
            >
              {busy ? "Getting…" : "Get"}
            </button>
          )
        )}
      </div>
      {error && (
        <p role="alert" className="rounded-control bg-error-bg p-2 text-xs text-error">
          {error}
        </p>
      )}
    </li>
  );
}
