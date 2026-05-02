-- Add rich HTML columns for TipTap body/summary (run once on existing DBs).
-- Then: Dashboard → Settings → API → reload schema (or restart PostgREST).

alter table public.projects add column if not exists summary_html text not null default '';
alter table public.blog_posts add column if not exists body_html text not null default '';

notify pgrst, 'reload schema';
