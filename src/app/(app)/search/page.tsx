import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return <PlaceholderPage title="Search" description="Ask a question and get the answer from inside the books. Coming in Phase 4." />;
}
