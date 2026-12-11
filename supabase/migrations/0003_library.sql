-- Phase 2: textbook library (books, chapters, searchable chunks) and PDF storage.
-- Run once in the Supabase SQL editor, after 0002.

create extension if not exists vector with schema extensions;

-- Used by every "admins only" policy. SECURITY DEFINER so it can read profiles
-- regardless of the caller's own policies.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create table public.books (
  id         uuid primary key default gen_random_uuid(),
  standard   smallint not null check (standard between 6 and 12),
  subject    text not null check (char_length(subject) between 1 and 80),
  term       smallint not null default 0 check (term between 0 and 3), -- 0 = full year
  medium     text not null check (medium in ('tamil', 'english')),
  title      text not null check (char_length(title) between 1 and 160),
  cover_url  text,
  created_at timestamptz not null default now(),
  unique (standard, subject, term, medium, title)
);

create table public.chapters (
  id            uuid primary key default gen_random_uuid(),
  book_id       uuid not null references public.books (id) on delete cascade,
  chapter_no    integer not null check (chapter_no > 0),
  title         text not null check (char_length(title) between 1 and 200),
  page_start    integer not null check (page_start > 0), -- printed page number of the PDF's first page
  page_end      integer,
  pdf_path      text,
  size_mb       numeric(7, 2),
  status        text not null default 'uploading' check (status in
                  ('uploading', 'extracting', 'needs_ocr', 'ocr', 'chunking',
                   'embedding', 'text_ready', 'ready', 'failed')),
  status_detail text,
  ocr_pages     integer[] not null default '{}',
  created_at    timestamptz not null default now(),
  unique (book_id, chapter_no)
);

create table public.chunks (
  id         bigint generated always as identity primary key,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  page_no    integer not null,
  text       text not null,
  embedding  extensions.vector(1024), -- voyage-4
  -- 'simple' keeps Tamil words whole and applies no English stemming.
  fts        tsvector generated always as (to_tsvector('simple', text)) stored
);

create index chunks_chapter_id_idx on public.chunks (chapter_id);
create index chunks_fts_idx on public.chunks using gin (fts);
create index chunks_embedding_idx on public.chunks
  using hnsw (embedding extensions.vector_cosine_ops);

-- Signed-in users read the library; only admins change it.
do $$
declare
  t text;
begin
  foreach t in array array['books', 'chapters', 'chunks'] loop
    execute format('alter table public.%I enable row level security', t);
    -- TRUNCATE ignores RLS, so grant only the four row operations.
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "Signed-in users read %s" on public.%I
                    for select to authenticated using (true)', t, t);
    execute format('create policy "Admins add %s" on public.%I
                    for insert to authenticated with check (public.is_admin())', t, t);
    execute format('create policy "Admins change %s" on public.%I
                    for update to authenticated
                    using (public.is_admin()) with check (public.is_admin())', t, t);
    execute format('create policy "Admins remove %s" on public.%I
                    for delete to authenticated using (public.is_admin())', t, t);
  end loop;
end;
$$;

-- Private bucket for chapter PDFs (50 MB per file).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chapters', 'chapters', false, 52428800, array['application/pdf']);

create policy "Signed-in users read chapter PDFs"
  on storage.objects for select to authenticated
  using (bucket_id = 'chapters');

create policy "Admins upload chapter PDFs"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'chapters' and public.is_admin());

create policy "Admins replace chapter PDFs"
  on storage.objects for update to authenticated
  using (bucket_id = 'chapters' and public.is_admin())
  with check (bucket_id = 'chapters' and public.is_admin());

create policy "Admins delete chapter PDFs"
  on storage.objects for delete to authenticated
  using (bucket_id = 'chapters' and public.is_admin());
