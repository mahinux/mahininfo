-- Company logos for the homepage marquee (dashboard-managed).
-- Run in Supabase SQL Editor after prior migrations.

create table if not exists public.client_logos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  company_name text not null default '',
  website_url text not null default '',
  logo_public_id text not null default '',
  sort_order int not null default 0
);

drop trigger if exists client_logos_updated on public.client_logos;
create trigger client_logos_updated
  before update on public.client_logos
  for each row execute function public.set_updated_at();

alter table public.client_logos enable row level security;

drop policy if exists "client_logos_select_public" on public.client_logos;
create policy "client_logos_select_public"
  on public.client_logos for select to anon, authenticated using (true);

drop policy if exists "client_logos_admin_insert" on public.client_logos;
create policy "client_logos_admin_insert"
  on public.client_logos for insert to authenticated
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "client_logos_admin_update" on public.client_logos;
create policy "client_logos_admin_update"
  on public.client_logos for update to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()))
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "client_logos_admin_delete" on public.client_logos;
create policy "client_logos_admin_delete"
  on public.client_logos for delete to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));
