import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SignOutButton } from "@/components/SignOutButton";
import { examsLabel } from "@/lib/constants";
import type { Profile } from "@/types/database";
import { BellIcon } from "./icons";
import { SidebarLinks, TabLinks } from "./NavLinks";

/** Desktop (md and up): left sidebar. Mobile: top bar + bottom tabs. */
export function AppShell({ profile, children }: { profile: Profile; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-6 border-r border-border bg-page p-4 md:flex">
        <Link href="/home" className="px-1">
          <Logo withName />
        </Link>
        <nav aria-label="Main" className="flex-1 overflow-y-auto">
          <SidebarLinks />
          {profile.role === "admin" && (
            <Link href="/admin" className="mt-1 flex min-h-11 items-center rounded-control pl-[2.875rem] text-sm hover:bg-tint">
              Admin
            </Link>
          )}
        </nav>
        <div className="flex flex-col gap-3">
          <div className="rounded-card bg-tint p-3 text-sm">
            <p className="font-semibold">{examsLabel(profile.exams)}</p>
            <p>{profile.streak_count}-day streak</p>
          </div>
          <SignOutButton />
        </div>
      </aside>

      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-page px-4 pb-2 pt-[calc(env(safe-area-inset-top)+0.5rem)] md:hidden">
        <Link href="/home">
          <Logo withName />
        </Link>
        <Link
          href="/notifications"
          aria-label="Notifications"
          className="grid size-11 place-items-center rounded-control"
        >
          <BellIcon />
        </Link>
      </header>

      <main className="px-4 pt-6 pb-[calc(env(safe-area-inset-bottom)+5rem)] md:ml-60 md:px-8 md:pb-8">
        <div className="mx-auto max-w-3xl">{children}</div>
      </main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-page pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <TabLinks />
      </nav>
    </div>
  );
}
