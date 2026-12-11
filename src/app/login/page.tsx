import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { isSupabaseConfigured } from "@/lib/env";
import { ClearCachedPages } from "./ClearCachedPages";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 p-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <Logo size={64} />
        <h1 className="text-2xl font-semibold">Meritly</h1>
        <p className="text-muted">Your merit, your post</p>
      </header>

      {isSupabaseConfigured ? (
        <LoginForm
          initialError={error ? "Google sign-in did not finish. Please try again." : null}
        />
      ) : (
        <p className="rounded-card bg-error-bg p-3 text-sm text-error">
          Sign-in is not set up yet. Add the Supabase keys to <code>.env.local</code> and restart
          the app (see README).
        </p>
      )}

      <InstallPrompt />
      <ClearCachedPages />
    </main>
  );
}
