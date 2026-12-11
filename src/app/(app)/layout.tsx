import { redirect } from "next/navigation";
import { ShellCacheWarmer } from "@/components/pwa/ShellCacheWarmer";
import { AppShell } from "@/components/shell/AppShell";
import { isOnboarded, requireProfile } from "@/lib/profile";

// Per-user pages: never prerender, even if built without Supabase keys.
export const dynamic = "force-dynamic";

/** Everything in this group needs a signed-in, onboarded user. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();
  if (!isOnboarded(profile)) redirect("/onboarding");

  return (
    <AppShell profile={profile}>
      {children}
      <ShellCacheWarmer />
    </AppShell>
  );
}
