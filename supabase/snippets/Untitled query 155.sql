insert into public.staff_profiles (user_id, role, active, display_label)
select id, 'admin', true, 'Local Admin'
from auth.users
where email = 'admin@local.test'
on conflict (user_id) do update
  set role = excluded.role, active = true;

insert into public.staff_profiles (user_id, role, active, display_label)
select id, 'safeguarding_lead', true, 'Local Safeguarding Lead'
from auth.users
where email = 'lead@local.test'
on conflict (user_id) do update
  set role = excluded.role, active = true;