-- Migration 0012: Optional editable profile fields for staff/admin profiles
-- Role, active status, and user_id remain strictly protected (OQ-19).

alter table public.staff_profiles
  add column if not exists contact_phone text null
  check (contact_phone is null or char_length(trim(contact_phone)) between 7 and 32);

alter table public.staff_profiles
  add column if not exists designation text null
  check (designation is null or char_length(trim(designation)) between 2 and 120);

alter table public.staff_profiles
  add column if not exists bio text null
  check (bio is null or char_length(bio) <= 400);
