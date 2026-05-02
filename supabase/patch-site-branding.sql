-- Header logo (Cloudinary public_id) + site-wide Google Font name (see SITE_GOOGLE_FONT_OPTIONS in app).

alter table public.site_config add column if not exists logo_public_id text not null default '';
alter table public.site_config add column if not exists google_font_family text not null default '';

notify pgrst, 'reload schema';
