-- Migration 0014: Per-staff admin-configurable sidebar/workspace module permissions

alter table public.staff_profiles
  add column if not exists allowed_modules text[] not null default array['cases']::text[];

update public.staff_profiles
set allowed_modules = case
  when role = 'safeguarding_lead' then array['cases', 'sos', 'feedback', 'audit']::text[]
  when role = 'district_police' then array['cases', 'sos']::text[]
  when role = 'admin' then array['sos', 'feedback', 'audit']::text[]
  else array['cases']::text[]
end
where allowed_modules = array['cases']::text[];
