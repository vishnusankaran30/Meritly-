import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/PlaceholderPage";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return <PlaceholderPage title="Progress" description="Streaks, accuracy and weak topics. Coming in Phase 6." />;
}
