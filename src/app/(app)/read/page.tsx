import type { Metadata } from "next";
import { ChapterReader } from "@/components/library/ChapterReader";

export const metadata: Metadata = { title: "Reader" };

export default function ReadPage() {
  return <ChapterReader />;
}
