-- Portfolio CMS — run in Supabase SQL Editor (full script).
-- After signup at Authentication, insert your user id into site_admins (see bottom).

-- Extensions
create extension if not exists "pgcrypto";

-- Admin allowlist (only these users can edit via dashboard)
create table if not exists public.site_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.site_admins enable row level security;

drop policy if exists "site_admins_select_own" on public.site_admins;
create policy "site_admins_select_own"
  on public.site_admins for select to authenticated
  using (user_id = auth.uid());

-- Dashboard checks membership via RPC so reads are reliable with SSR cookies + RLS
create or replace function public.is_dashboard_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.site_admins s
    where s.user_id = auth.uid()
  );
$$;

revoke all on function public.is_dashboard_editor() from public;
grant execute on function public.is_dashboard_editor() to authenticated;

-- Singleton site + navigation + footer copy
create table if not exists public.site_config (
  id uuid primary key default '00000000-0000-0000-0000-000000000001'::uuid,
  updated_at timestamptz not null default now(),
  name text not null default '',
  tagline text not null default '',
  description text not null default '',
  email text not null default '',
  linkedin_url text not null default '',
  github_url text not null default '',
  twitter_url text not null default '',
  footer_note text not null default '',
  nav_items jsonb not null default '[
    {"href":"/","label":"Home"},
    {"href":"/projects","label":"Projects"},
    {"href":"/blog","label":"Blog"},
    {"href":"/about","label":"About"},
    {"href":"/contact","label":"Contact"}
  ]'::jsonb,
  avatar_public_id text not null default '',
  logo_public_id text not null default '',
  google_font_family text not null default '',
  theme_color text not null default '',
  favicon_public_id text not null default ''
);

alter table public.site_config add column if not exists avatar_public_id text not null default '';
alter table public.site_config add column if not exists logo_public_id text not null default '';
alter table public.site_config add column if not exists google_font_family text not null default '';
alter table public.site_config add column if not exists theme_color text not null default '';
alter table public.site_config add column if not exists favicon_public_id text not null default '';

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique,
  title text not null,
  summary text not null,
  summary_html text not null default '',
  tags text[] not null default '{}',
  year text not null default '',
  href text,
  sort_order int not null default 0,
  featured_image_public_id text not null default ''
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique,
  title text not null,
  post_date date not null,
  excerpt text not null,
  reading_minutes int not null default 5,
  paragraphs jsonb not null default '[]'::jsonb,
  body_html text not null default '',
  featured_image_public_id text not null default ''
);

alter table public.projects add column if not exists featured_image_public_id text not null default '';
alter table public.projects add column if not exists summary_html text not null default '';
alter table public.blog_posts add column if not exists featured_image_public_id text not null default '';
alter table public.blog_posts add column if not exists body_html text not null default '';

-- Singleton resume / About page (editable from dashboard)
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

-- Triggers: updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists site_config_updated on public.site_config;
create trigger site_config_updated
  before update on public.site_config
  for each row execute function public.set_updated_at();

drop trigger if exists projects_updated on public.projects;
create trigger projects_updated
  before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists blog_posts_updated on public.blog_posts;
create trigger blog_posts_updated
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

drop trigger if exists resume_profile_updated on public.resume_profile;
create trigger resume_profile_updated
  before update on public.resume_profile
  for each row execute function public.set_updated_at();

-- RLS
alter table public.site_config enable row level security;
alter table public.projects enable row level security;
alter table public.blog_posts enable row level security;
alter table public.resume_profile enable row level security;

drop policy if exists "site_config_select_public" on public.site_config;
create policy "site_config_select_public"
  on public.site_config for select to anon, authenticated using (true);

drop policy if exists "projects_select_public" on public.projects;
create policy "projects_select_public"
  on public.projects for select to anon, authenticated using (true);

drop policy if exists "blog_posts_select_public" on public.blog_posts;
create policy "blog_posts_select_public"
  on public.blog_posts for select to anon, authenticated using (true);

drop policy if exists "resume_profile_select_public" on public.resume_profile;
create policy "resume_profile_select_public"
  on public.resume_profile for select to anon, authenticated using (true);

-- Writes only for allowlisted admins
drop policy if exists "site_config_admin_insert" on public.site_config;
create policy "site_config_admin_insert"
  on public.site_config for insert to authenticated
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "site_config_admin_update" on public.site_config;
create policy "site_config_admin_update"
  on public.site_config for update to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()))
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "projects_admin_insert" on public.projects;
create policy "projects_admin_insert"
  on public.projects for insert to authenticated
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "projects_admin_update" on public.projects;
create policy "projects_admin_update"
  on public.projects for update to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()))
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "projects_admin_delete" on public.projects;
create policy "projects_admin_delete"
  on public.projects for delete to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "blog_posts_admin_insert" on public.blog_posts;
create policy "blog_posts_admin_insert"
  on public.blog_posts for insert to authenticated
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "blog_posts_admin_update" on public.blog_posts;
create policy "blog_posts_admin_update"
  on public.blog_posts for update to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()))
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "blog_posts_admin_delete" on public.blog_posts;
create policy "blog_posts_admin_delete"
  on public.blog_posts for delete to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "resume_profile_admin_insert" on public.resume_profile;
create policy "resume_profile_admin_insert"
  on public.resume_profile for insert to authenticated
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

drop policy if exists "resume_profile_admin_update" on public.resume_profile;
create policy "resume_profile_admin_update"
  on public.resume_profile for update to authenticated
  using (exists (select 1 from public.site_admins s where s.user_id = auth.uid()))
  with check (exists (select 1 from public.site_admins s where s.user_id = auth.uid()));

-- Dashboard featured image (SECURITY DEFINER): reliable updates after Cloudinary upload when direct UPDATE misbehaves.
create or replace function public.dashboard_set_featured_image(
  p_target text,
  p_entity_id uuid,
  p_featured_value text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  n int;
begin
  if not public.is_dashboard_editor() then
    raise exception 'Forbidden: dashboard editors only';
  end if;

  if lower(trim(p_target)) = 'blog' then
    update public.blog_posts
    set featured_image_public_id = coalesce(p_featured_value, ''),
        updated_at = now()
    where id = p_entity_id;
    get diagnostics n = row_count;
    if n = 0 then
      raise exception 'Blog post not found';
    end if;
  elsif lower(trim(p_target)) = 'project' then
    update public.projects
    set featured_image_public_id = coalesce(p_featured_value, ''),
        updated_at = now()
    where id = p_entity_id;
    get diagnostics n = row_count;
    if n = 0 then
      raise exception 'Project not found';
    end if;
  else
    raise exception 'Invalid p_target (use blog or project)';
  end if;
end;
$$;

revoke all on function public.dashboard_set_featured_image(text, uuid, text) from public;
grant execute on function public.dashboard_set_featured_image(text, uuid, text) to authenticated;

-- Seed site row (upsert)
insert into public.site_config (id, name, tagline, description, email, linkedin_url, github_url, twitter_url, footer_note, avatar_public_id)
values (
  '00000000-0000-0000-0000-000000000001',
  'Mahin',
  'AI-driven product designer & builder',
  'UX roots, shipping AI-native products—from research and systems to prompts, prototypes, and production interfaces.',
  'hello@example.com',
  'https://linkedin.com',
  'https://github.com',
  'https://twitter.com',
  'Crafted with Next.js and shadcn/ui.',
  ''
)
on conflict (id) do nothing;

insert into public.resume_profile (id)
values ('00000000-0000-0000-0000-000000000002')
on conflict (id) do nothing;

-- Example projects (skip if slugs exist)
insert into public.projects (slug, title, summary, tags, year, href, sort_order)
values
  ('copilot-onboarding', 'Copilot onboarding flow',
   'Research-backed onboarding for an AI assistant: progressive disclosure, trust cues, and recoverable failures.',
   array['UX research','AI UX','Design systems'], '2025', '#', 0),
  ('prompt-studio', 'Prompt Studio',
   'Internal tool for drafting, versioning, and evaluating prompts with designers and engineers in one loop.',
   array['Product design','React','LLM tooling'], '2025', '#', 1),
  ('semantic-search', 'Semantic search redesign',
   'End-to-end UX for embeddings-powered search: empty states, relevance feedback, and transparent AI behavior.',
   array['Information architecture','Prototyping'], '2024', '#', 2),
  ('design-to-code', 'Design tokens → code pipeline',
   'Bridged Figma variables and a component library so shipped UI stays faithful without manual handoff.',
   array['Design ops','Frontend'], '2024', '#', 3)
on conflict (slug) do nothing;

insert into public.blog_posts (slug, title, post_date, excerpt, reading_minutes, paragraphs)
values
  ('from-frames-to-feedback-loops', 'From frames to feedback loops', '2026-04-12',
   'Why the best AI products treat design as continuous calibration—not a wireframe handoff.', 6,
   '["When interfaces depend on models, the ''final design'' is a moving target. Static mocks still matter for alignment, but the durable artifact is the feedback loop: how you observe behavior, label failures, and tighten the product.",
    "As a designer moving into building, I optimize for three things: observable interactions (logs and traces designers can read), evaluation hooks (human review where it matters), and UI that admits uncertainty—loading, citations, retries—without feeling broken.",
    "If you are transitioning too, borrow from UX: scenario depth, edge-case empathy, and narrative clarity. Those skills translate directly into better prompts, better guardrails, and better shipped experiences."]'::jsonb),
  ('designing-for-model-failure', 'Designing for model failure', '2026-03-02',
   'Patterns that keep trust when outputs are wrong: recovery paths, scoped autonomy, and explainability.', 8,
   '["Users forgive imperfect AI when the product helps them recover fast. That means predictable failure modes: timeouts, refusals, and partial answers should each map to a clear next step.",
    "Scoped autonomy helps—let people steer intensity (short vs deep answer), constrain inputs (templates), and rewind (edit prompt, regenerate). Transparency is not a wall of model math; it is contextual reassurance about what the system tried and what it skipped.",
    "In prototypes, I stress-test with adversarial inputs and boring inputs alike. The latter often surfaces UX gaps first."]'::jsonb),
  ('what-i-ship-in-a-builder-week', 'What I ship in a builder week', '2026-01-18',
   'A lightweight cadence for solo exploration: hypothesis, thin vertical slice, and a demo worth critiquing.', 5,
   '["A builder week is not about volume; it is about closure. I start with one hypothesis tied to a user outcome, then implement the smallest path that proves or disproves it.",
    "That usually includes a rough backend contract, a UI shell with real states, and one evaluation—either qualitative (five interviews) or quantitative (a simple rubric).",
    "The artifact at the end should be demoable. Critique needs something concrete, even if the code is disposable."]'::jsonb)
on conflict (slug) do nothing;

-- After signup: allowlist your user for the dashboard (replace UUID if needed):
-- insert into public.site_admins (user_id) values ('YOUR_AUTH_USER_UUID_HERE') on conflict (user_id) do nothing;
