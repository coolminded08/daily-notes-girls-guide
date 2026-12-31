-- Migration 0009: Staff registration applications & admin approval workflow
-- Applicants cannot log in unless approved (active = true in staff_profiles).

create table public.staff_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  email text not null unique check (char_length(trim(email)) between 5 and 160),
  phone text not null check (char_length(trim(phone)) between 7 and 32),
  requested_role public.staff_role not null,
  district text not null check (char_length(trim(district)) between 2 and 64),
  organization text not null check (char_length(trim(organization)) between 2 and 160),
  designation text not null check (char_length(trim(designation)) between 2 and 120),
  qualification text null check (qualification is null or char_length(qualification) <= 240),
  employee_or_badge_id text null check (employee_or_badge_id is null or char_length(employee_or_badge_id) <= 64),
  motivation text not null check (char_length(trim(motivation)) between 10 and 1500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'on_hold', 'rejected')),
  decision_reason text null check (decision_reason is null or char_length(decision_reason) <= 500),
  reviewed_by uuid null references public.staff_profiles (user_id) on delete set null,
  reviewed_at timestamptz null,
  auth_user_id uuid null references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint staff_app_no_admin_self_apply check (requested_role <> 'admin')
);

create index staff_applications_status_created_idx
  on public.staff_applications (status, created_at desc);

create trigger staff_applications_set_updated_at
  before update on public.staff_applications
  for each row execute function private.set_updated_at();

alter table public.staff_applications enable row level security;

revoke all on table public.staff_applications from public, anon, authenticated;
grant select, update, delete on table public.staff_applications to authenticated;
grant all on table public.staff_applications to service_role;

create policy staff_applications_select_admin_or_lead
  on public.staff_applications
  for select
  to authenticated
  using (private.current_staff_role() in ('admin', 'safeguarding_lead'));

create policy staff_applications_update_admin
  on public.staff_applications
  for update
  to authenticated
  using (private.current_staff_role() = 'admin')
  with check (private.current_staff_role() = 'admin');

create policy staff_applications_delete_admin
  on public.staff_applications
  for delete
  to authenticated
  using (private.current_staff_role() = 'admin');
