-- Page SEO, OG images for listing pages + About, and editable home page copy.
-- Run in Supabase SQL Editor after prior migrations.

alter table public.site_config add column if not exists home_page jsonb not null default '{}'::jsonb;

alter table public.site_config add column if not exists seo_home_title text not null default '';
alter table public.site_config add column if not exists seo_home_description text not null default '';
alter table public.site_config add column if not exists seo_home_og_public_id text not null default '';

alter table public.site_config add column if not exists seo_projects_title text not null default '';
alter table public.site_config add column if not exists seo_projects_description text not null default '';
alter table public.site_config add column if not exists seo_projects_og_public_id text not null default '';

alter table public.site_config add column if not exists seo_blog_title text not null default '';
alter table public.site_config add column if not exists seo_blog_description text not null default '';
alter table public.site_config add column if not exists seo_blog_og_public_id text not null default '';

alter table public.site_config add column if not exists seo_about_title text not null default '';
alter table public.site_config add column if not exists seo_about_description text not null default '';
alter table public.site_config add column if not exists seo_about_og_public_id text not null default '';

alter table public.projects add column if not exists meta_title text not null default '';
alter table public.projects add column if not exists meta_description text not null default '';

alter table public.blog_posts add column if not exists meta_title text not null default '';
alter table public.blog_posts add column if not exists meta_description text not null default '';
