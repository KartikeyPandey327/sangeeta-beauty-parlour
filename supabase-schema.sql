-- Run this in Supabase Dashboard -> SQL Editor -> New Query -> Run
create table if not exists public.parlour_store (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

alter table public.parlour_store disable row level security;
grant all on table public.parlour_store to anon, authenticated;
