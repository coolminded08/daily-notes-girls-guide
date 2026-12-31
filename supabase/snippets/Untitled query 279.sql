insert into public.staff_profiles (user_id, role, active, display_label)
select id, 'admin', true, 'Local Admin'
from auth.users
where email = 'admin@admin.com'
on conflict (user_id) do update
  set role = 'admin', active = true;