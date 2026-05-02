-- ============================================================================
-- RUN THIS in Supabase → SQL Editor → Run
-- Fixes: "Could not find the 'avatar_public_id' column of 'site_config'"
-- Safe to run multiple times (IF NOT EXISTS).
-- ============================================================================

alter table public.site_config
  add column if not exists avatar_public_id text not null default '';

-- Optional: confirm the column exists (should return one row)
-- select column_name, data_type
-- from information_schema.columns
-- where table_schema = 'public' and table_name = 'site_config' and column_name = 'avatar_public_id';
