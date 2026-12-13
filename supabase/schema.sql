-- ============================================================
-- CBT Diary — Supabase schema
-- Run this in the Supabase SQL Editor (https://app.supabase.com/project/_/sql)
-- ============================================================

begin;

-- 1. Table: thoughts
create table if not exists public.thoughts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trigger text not null,
  thought text not null,
  emotion text not null check (length(emotion) > 0),
  emotion_emoji text not null,
  intensity int not null check (intensity >= 1 and intensity <= 10),
  behavior text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Row Level Security
alter table public.thoughts enable row level security;

-- 2a. Users can read only their own thoughts
drop policy if exists "users_select_own_thoughts" on public.thoughts;
create policy "users_select_own_thoughts"
  on public.thoughts for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 2b. Users can insert only their own thoughts
drop policy if exists "users_insert_own_thoughts" on public.thoughts;
create policy "users_insert_own_thoughts"
  on public.thoughts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- 2c. Users can update only their own thoughts
drop policy if exists "users_update_own_thoughts" on public.thoughts;
create policy "users_update_own_thoughts"
  on public.thoughts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 2d. Users can delete only their own thoughts
drop policy if exists "users_delete_own_thoughts" on public.thoughts;
create policy "users_delete_own_thoughts"
  on public.thoughts for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Grants
revoke all on public.thoughts from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.thoughts to authenticated;

-- 4. Trigger: auto-update updated_at
create or replace function public.handle_update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists handle_thoughts_updated_at on public.thoughts;
create trigger handle_thoughts_updated_at
  before update on public.thoughts
  for each row
  execute function public.handle_update_updated_at();

commit;
