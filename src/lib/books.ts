import type { Book } from "@/types/database";

export const SCERT_SOURCE =
  "Source: Tamil Nadu State Council of Educational Research and Training (SCERT)";

export const STANDARDS = [6, 7, 8, 9, 10, 11, 12] as const;

export const TERMS = [
  { value: 0, label: "Full year" },
  { value: 1, label: "Term 1" },
  { value: 2, label: "Term 2" },
  { value: 3, label: "Term 3" },
] as const;

/** Suggestions for the admin form; any subject name is accepted. */
export const SUBJECTS = [
  "Tamil",
  "English",
  "Mathematics",
  "Science",
  "Social Science",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Geography",
  "Economics",
  "Political Science",
  "Commerce",
];

export const termLabel = (term: number) =>
  TERMS.find((item) => item.value === term)?.label ?? "";

/** "7th std Social Science", the form used in source links. */
export const bookTitle = (standard: number, subject: string) =>
  `${standard}th std ${subject}`;

/** Standard, then subject, then term. */
export const compareBooks = (a: Book, b: Book) =>
  a.standard - b.standard || a.subject.localeCompare(b.subject) || a.term - b.term;

export const formatMb = (mb: number) => `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
