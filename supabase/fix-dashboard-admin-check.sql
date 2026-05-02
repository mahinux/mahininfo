-- ONLY after tables exist (run complete-setup.sql or schema.sql first).
-- If you see: relation "public.site_admins" does not exist → run supabase/complete-setup.sql instead.

insert into public.site_admins (user_id)
values ('9e7a6f0b-626b-4812-b14a-5acd5106f338')
on conflict (user_id) do nothing;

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
