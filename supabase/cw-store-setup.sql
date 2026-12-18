-- Sync table of the Core Workout app (js/sync.js): one row per user and key
-- (sessions, log, msettings, challenges, tomb, push). Same access rule as the Karteikarten table: own rows only.
create table if not exists public.cw_store (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key        text not null,
  value      jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.cw_store enable row level security;
drop policy if exists "Eigene Einträge" on public.cw_store;
create policy "Eigene Einträge" on public.cw_store for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.cw_store to authenticated, service_role;
