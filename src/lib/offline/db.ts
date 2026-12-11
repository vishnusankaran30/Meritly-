import { openDB, type DBSchema } from "idb";
import type { Medium } from "@/lib/constants";

/** Everything needed to list and open a downloaded chapter without a network. */
export type SavedChapter = {
  id: string;
  chapterNo: number;
  title: string;
  pageStart: number;
  bookTitle: string;
  standard: number;
  subject: string;
  term: number;
  medium: Medium;
  bytes: number;
  savedAt: number;
};

interface MeritlyDb extends DBSchema {
  chapters: { key: string; value: SavedChapter };
  files: { key: string; value: Blob };
}

const open = () =>
  openDB<MeritlyDb>("meritly", 1, {
    upgrade(db) {
      db.createObjectStore("chapters", { keyPath: "id" });
      db.createObjectStore("files");
    },
  });

const listeners = new Set<() => void>();
/** Notifies when downloads are added or removed in this tab. */
export function onSavedChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function saveChapter(chapter: SavedChapter, file: Blob) {
  const db = await open();
  const tx = db.transaction(["chapters", "files"], "readwrite");
  await Promise.all([
    tx.objectStore("chapters").put(chapter),
    tx.objectStore("files").put(file, chapter.id),
    tx.done,
  ]);
  listeners.forEach((listener) => listener());
}

export async function removeChapter(id: string) {
  const db = await open();
  const tx = db.transaction(["chapters", "files"], "readwrite");
  await Promise.all([
    tx.objectStore("chapters").delete(id),
    tx.objectStore("files").delete(id),
    tx.done,
  ]);
  listeners.forEach((listener) => listener());
}

export const listSaved = async () => (await open()).getAll("chapters");
export const getSaved = async (id: string) => (await open()).get("chapters", id);
export const getSavedFile = async (id: string) => (await open()).get("files", id);
