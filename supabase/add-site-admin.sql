-- Allow dashboard editing for ONE auth user (run in Supabase SQL Editor).
-- The UUID must be exactly the same as: Dashboard → "Your session" UUID,
-- or Authentication → Users → User UID (they must match).

insert into public.site_admins (user_id)
values ('9e7a6f0b-626b-4812-b14a-5acd5106f338')
on conflict (user_id) do nothing;

-- Verify (optional): should return one row after insert.
-- select * from public.site_admins where user_id = '9e7a6f0b-626b-4812-b14a-5acd5106f338';
