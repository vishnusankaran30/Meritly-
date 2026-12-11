-- Phase 1: user profiles. Run once in the Supabase SQL editor.

create table public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  name             text check (char_length(name) between 1 and 80),
  exam             text check (exam in ('group1', 'group2', 'group4', 'vao', 'other')),
  medium           text check (medium in ('tamil', 'english')),
  role             text not null default 'user' check (role in ('user', 'admin')),
  streak_count     integer not null default 0 check (streak_count >= 0),
  last_active_date date,
  created_at       timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- RLS limits which ROWS a user touches, not which COLUMNS. Without these grants
-- a user could set their own role to 'admin' or forge a streak.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name, exam, medium) on public.profiles to authenticated;

-- Create the profile row automatically when someone signs up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    -- Google supplies a name; phone sign-ups fill it in during onboarding.
    nullif(left(trim(new.raw_user_meta_data ->> 'full_name'), 80), '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill accounts created before this migration ran.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;
