"use client";

import { useEffect } from "react";
import { postToServiceWorker } from "@/lib/pwa/service-worker";

/** Anyone reaching /login is signed out, so drop pages cached for the last user. */
export function ClearCachedPages() {
  useEffect(() => {
    void postToServiceWorker({ type: "CLEAR_PAGES" });
  }, []);
  return null;
}
