import type { Metadata } from "next";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
      <Logo size={56} />
      <h1 className="text-xl font-semibold">You are offline</h1>
      <p className="text-sm text-muted">This page is not saved yet. Connect and try again.</p>
      {/* A plain link: it must make a full request even without JavaScript. */}
      <a href="/home" className="btn-primary">
        Try again
      </a>
    </main>
  );
}
