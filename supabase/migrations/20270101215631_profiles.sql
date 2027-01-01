-- Profiles (foundation-03): owner-linked profile row used to prove migrations, RLS and DB tests.
-- Columns for plan, recipe_language and print defaults are added by accounts-and-data-02.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);
