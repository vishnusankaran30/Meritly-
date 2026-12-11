import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPanel } from "@/components/admin/AdminPanel";
import { requireProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  // The page is hidden here; the database rules are what actually protect the data.
  const profile = await requireProfile();
  if (profile.role !== "admin") notFound();

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Admin: chapters</h1>
      <AdminPanel />
    </section>
  );
}
