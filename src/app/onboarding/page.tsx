import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { isOnboarded, requireProfile } from "@/lib/profile";
import { OnboardingForm } from "./OnboardingForm";

// Per-user pages: never prerender, even if built without Supabase keys.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Welcome" };

export default async function OnboardingPage() {
  const profile = await requireProfile();
  if (isOnboarded(profile)) redirect("/home");

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 p-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <Logo size={48} />
        <h1 className="text-xl font-semibold">Tell us about your preparation</h1>
      </header>
      <OnboardingForm profile={profile} />
    </main>
  );
}
