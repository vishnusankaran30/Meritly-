import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = { title: "My notes" };

export default function NotesPage() {
  return <PlaceholderPage title="My notes" description="Your private highlights, notes and flashcards. Coming in Phase 3." />;
}
