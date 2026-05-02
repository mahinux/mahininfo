-- Customer testimonials for the homepage (dashboard-managed).
-- Run in Supabase SQL Editor after prior migrations.

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  quote text not null default '',
  author_name text not null default '',
  author_title text not null default '',
  author_avatar_public_id text not null default '',
  sort_order int not null default 0
);

drop trigger if exists testimonials_updated on public.testimonials;
create trigger testimonials_updated
  before update on public.testimonials
  for each row execute function public.set_updated_at();

alter table public.testimonials enable row level security;

drop policy if exists "testimonials_select_public" on public.testimonials;
create policy "testimonials_select_public"
  on public.testimonials for select to anon, authenticated using (true);

drop policy if exists "testimonials_admin_insert" on public.testimonials;
create policy "testimonials_admin_insert"
  on public.testimonials for insert to authenticated
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "testimonials_admin_update" on public.testimonials;
create policy "testimonials_admin_update"
  on public.testimonials for update to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()))
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "testimonials_admin_delete" on public.testimonials;
create policy "testimonials_admin_delete"
  on public.testimonials for delete to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));
