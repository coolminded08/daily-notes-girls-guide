-- Migration 0016: Add account_status (active/on_hold) and status_reason to staff_profiles

alter table public.staff_profiles
  add column if not exists account_status text not null default 'active'
  check (account_status in ('active', 'on_hold'));

alter table public.staff_profiles
  add column if not exists status_reason text null
  check (status_reason is null or char_length(status_reason) <= 500);
