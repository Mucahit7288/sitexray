-- Optional Postgres storage schema for SiteXray reports (Supabase / Postgres).
-- Run this once in your Supabase SQL Editor when using SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.

create table if not exists public.sitexray_reports (
  id text primary key,
  domain text not null,
  overall_score integer not null check (overall_score >= 0 and overall_score <= 100),
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists sitexray_reports_created_at_idx
  on public.sitexray_reports (created_at desc);

alter table public.sitexray_reports enable row level security;

-- All reads/writes go through SiteXray server API routes using the service role key.
-- No anonymous public policies are enabled by default.
