-- Add featured image public_id columns for Cloudinary (existing databases).
-- Run this whole script in Supabase → SQL Editor.
-- Safe to run multiple times.

alter table public.projects add column if not exists featured_image_public_id text not null default '';
alter table public.blog_posts add column if not exists featured_image_public_id text not null default '';

-- Refresh PostgREST schema cache so the API sees the new columns (fixes PGRST204 / "schema cache").
notify pgrst, 'reload schema';
