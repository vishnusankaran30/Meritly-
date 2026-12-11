import type { Metadata } from "next";
import Link from "next/link";
import { SavedForOffline } from "@/components/library/SavedForOffline";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { SignOutButton } from "@/components/SignOutButton";
import { examsLabel } from "@/lib/constants";
import { requireProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const profile = await requireProfile();

  return (
    <section className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">Vanakkam, {profile.name}</h1>
        <p className="text-sm text-muted">
          {examsLabel(profile.exams)} · {profile.streak_count}-day streak
        </p>
      </header>

      <InstallPrompt />

      <div className="card">
        <h2 className="font-semibold">Today&apos;s 10 questions</h2>
        <p className="text-sm text-muted">Your daily practice set arrives in Phase 5.</p>
      </div>

      <SavedForOffline />

      {profile.role === "admin" && (
        <Link href="/admin" className="btn-outline md:hidden">
          Admin: upload chapters
        </Link>
      )}
      <Link href="/progress" className="btn-outline md:hidden">
        View progress
      </Link>
      <SignOutButton className="md:hidden" />
    </section>
  );
}
