-- A user can prepare for several exams: profiles.exam (one) becomes exams (list).
-- Run once in the Supabase SQL editor, after 0001.

alter table public.profiles
  add column exams text[] not null default '{}'
  constraint profiles_exams_check
  check (exams <@ array['group1', 'group2', 'group4', 'vao', 'other']);

-- Keep choices made before this change.
update public.profiles set exams = array[exam] where exam is not null;

alter table public.profiles drop column exam;

grant update (exams) on public.profiles to authenticated;
