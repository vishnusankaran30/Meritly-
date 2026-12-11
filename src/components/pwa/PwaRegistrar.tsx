"use client";

import { useEffect } from "react";
import "@/lib/pwa/install-store"; // attaches the install-prompt listener early

/** Registers the service worker (production only: it would cache stale dev assets). */
export function PwaRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .catch((error) => console.error("Service worker registration failed", error));
  }, []);
  return null;
}
