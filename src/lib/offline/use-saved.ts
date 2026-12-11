"use client";

import { useEffect, useState } from "react";
import { listSaved, onSavedChange, type SavedChapter } from "./db";

/** Downloaded chapters, newest first. `null` while loading. */
export function useSavedChapters() {
  const [saved, setSaved] = useState<SavedChapter[] | null>(null);

  useEffect(() => {
    let active = true;
    const load = () =>
      listSaved()
        .then((items) => {
          if (active) setSaved(items.sort((a, b) => b.savedAt - a.savedAt));
        })
        .catch((error) => {
          console.error("Reading saved chapters failed", error);
          if (active) setSaved([]);
        });
    void load();
    const unsubscribe = onSavedChange(load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return saved;
}

export const totalMb = (items: SavedChapter[]) =>
  items.reduce((sum, item) => sum + item.bytes, 0) / 1024 / 1024;
