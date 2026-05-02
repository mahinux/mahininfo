-- Fixes dashboard “upload featured image” when direct UPDATE fails or PostgREST/RLS is flaky.
-- Run in Supabase → SQL Editor. Uploads still go to Cloudinary from your Next.js server; this only helps persist the URL/public_id to Postgres.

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

notify pgrst, 'reload schema';
