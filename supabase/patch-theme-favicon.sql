-- Custom theme color (hex, empty = default violet) + favicon (Cloudinary public_id, empty = default favicon.ico).

alter table public.site_config add column if not exists theme_color text not null default '';
alter table public.site_config add column if not exists favicon_public_id text not null default '';

notify pgrst, 'reload schema';
