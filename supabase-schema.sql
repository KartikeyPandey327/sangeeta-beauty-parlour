-- Run this once in your Supabase Dashboard -> SQL Editor -> New Query -> Run
create table if not exists public.parlour_store (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
