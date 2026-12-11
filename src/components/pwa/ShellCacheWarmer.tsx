"use client";

import { useEffect } from "react";
import { postToServiceWorker } from "@/lib/pwa/service-worker";

/** Once signed in, ask the worker to cache every shell page for offline use. */
export function ShellCacheWarmer() {
  useEffect(() => {
    void postToServiceWorker({ type: "CACHE_SHELL" });
  }, []);
  return null;
}
