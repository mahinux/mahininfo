-- About / resume page (singleton). Requires `public.set_updated_at()` from the main schema already applied.
-- Run once on existing DBs; then reload PostgREST schema if needed.

create table if not exists public.resume_profile (
  id uuid primary key default '00000000-0000-0000-0000-000000000002'::uuid,
  updated_at timestamptz not null default now(),
  resume_photo_public_id text not null default '',
  display_name text not null default '',
  headline text not null default '',
  about_text text not null default '',
  location text not null default '',
  phone text not null default '',
  email text not null default '',
  social_profiles jsonb not null default '[]'::jsonb,
  education jsonb not null default '[]'::jsonb,
  certifications jsonb not null default '[]'::jsonb,
  skill_sets jsonb not null default '[]'::jsonb,
  job_experience jsonb not null default '[]'::jsonb
);

drop trigger if exists resume_profile_updated on public.resume_profile;
create trigger resume_profile_updated
  before update on public.resume_profile
  for each row execute function public.set_updated_at();

alter table public.resume_profile enable row level security;

drop policy if exists "resume_profile_select_public" on public.resume_profile;
create policy "resume_profile_select_public"
  on public.resume_profile for select to anon, authenticated using (true);

drop policy if exists "resume_profile_admin_insert" on public.resume_profile;
create policy "resume_profile_admin_insert"
  on public.resume_profile for insert to authenticated
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "resume_profile_admin_update" on public.resume_profile;
create policy "resume_profile_admin_update"
  on public.resume_profile for update to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()))
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

insert into public.resume_profile (id)
values ('00000000-0000-0000-0000-000000000002')
on conflict (id) do nothing;

notify pgrst, 'reload schema';
