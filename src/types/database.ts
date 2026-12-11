import type { Exam, Medium } from "@/lib/constants";

/** Mirrors supabase/migrations. Extend as tables are added. */
export type Profile = {
  id: string;
  name: string | null;
  exams: Exam[];
  medium: Medium | null;
  role: "user" | "admin";
  streak_count: number;
  last_active_date: string | null;
  created_at: string;
};

export type Book = {
  id: string;
  standard: number;
  subject: string;
  term: number; // 0 = full year
  medium: Medium;
  title: string;
  cover_url: string | null;
  created_at: string;
};

export type ChapterStatus =
  | "uploading"
  | "extracting"
  | "needs_ocr"
  | "ocr"
  | "chunking"
  | "embedding"
  | "text_ready" // searchable by keyword, no embeddings yet
  | "ready"
  | "failed";

export type Chapter = {
  id: string;
  book_id: string;
  chapter_no: number;
  title: string;
  page_start: number;
  page_end: number | null;
  pdf_path: string | null;
  size_mb: number | null;
  status: ChapterStatus;
  status_detail: string | null;
  ocr_pages: number[];
  created_at: string;
};

export type Chunk = {
  id: number;
  chapter_id: string;
  page_no: number;
  text: string;
  embedding: string | null; // pgvector travels as "[0.1,0.2,…]"
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Pick<Profile, "id">;
        // Only these columns are granted to signed-in users.
        Update: Partial<Pick<Profile, "name" | "exams" | "medium">>;
        Relationships: [];
      };
      books: {
        Row: Book;
        Insert: Pick<Book, "standard" | "subject" | "term" | "medium" | "title">;
        Update: Partial<Omit<Book, "id" | "created_at">>;
        Relationships: [];
      };
      chapters: {
        Row: Chapter;
        Insert: Pick<Chapter, "book_id" | "chapter_no" | "title" | "page_start"> &
          Partial<Chapter>;
        Update: Partial<Chapter>;
        Relationships: [
          {
            foreignKeyName: "chapters_book_id_fkey";
            columns: ["book_id"];
            isOneToOne: false;
            referencedRelation: "books";
            referencedColumns: ["id"];
          },
        ];
      };
      chunks: {
        Row: Chunk;
        Insert: Pick<Chunk, "chapter_id" | "page_no" | "text">;
        Update: Partial<Pick<Chunk, "embedding">>;
        Relationships: [
          {
            foreignKeyName: "chunks_chapter_id_fkey";
            columns: ["chapter_id"];
            isOneToOne: false;
            referencedRelation: "chapters";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
