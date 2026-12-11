"use client";

import { useSyncExternalStore } from "react";
import {
  getInstallState,
  getServerInstallState,
  promptInstall,
  subscribe,
} from "@/lib/pwa/install-store";

/** "Install app" button where supported; manual steps on iPhone/iPad. */
export function InstallPrompt({ className = "" }: { className?: string }) {
  const state = useSyncExternalStore(subscribe, getInstallState, getServerInstallState);

  if (state === "none") return null;

  if (state === "ios") {
    return (
      <p className={`rounded-card border border-border bg-tint p-3 text-sm ${className}`}>
        To install Meritly, tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.
      </p>
    );
  }

  return (
    <button type="button" onClick={promptInstall} className={`btn-outline ${className}`}>
      Install app
    </button>
  );
}
