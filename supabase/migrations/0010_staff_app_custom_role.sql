-- Migration 0010: Save custom user-typed role when "Other" is selected on /staff/register

alter table public.staff_applications
  add column if not exists requested_role_other text null
  check (
    requested_role_other is null
    or char_length(trim(requested_role_other)) between 2 and 120
  );
