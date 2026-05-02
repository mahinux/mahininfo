-- Add Cloudinary public id for testimonial author headshot (homepage cards).
-- Run in Supabase SQL Editor if `testimonials` already existed without this column.

alter table public.testimonials
  add column if not exists author_avatar_public_id text not null default '';
