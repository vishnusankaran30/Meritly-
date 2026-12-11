"use client";

import { useState } from "react";
import { postToServiceWorker } from "@/lib/pwa/service-worker";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton({ className = "" }: { className?: string }) {
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    const { error } = await createClient().auth.signOut({ scope: "local" });
    if (error) {
      console.error(error);
      setBusy(false);
      window.alert("Could not sign out. Check your connection and try again.");
      return;
    }
    await postToServiceWorker({ type: "CLEAR_PAGES" });
    // Full reload so no signed-in data stays in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  }

  return (
    <button type="button" onClick={signOut} disabled={busy} className={`btn-outline ${className}`}>
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
