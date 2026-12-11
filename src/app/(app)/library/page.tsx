import type { Metadata } from "next";
import { LibraryBrowser } from "@/components/library/LibraryBrowser";
import { requireProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Library" };

export default async function LibraryPage() {
  const profile = await requireProfile();
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Library</h1>
      <LibraryBrowser defaultMedium={profile.medium ?? "english"} />
    </section>
  );
}
