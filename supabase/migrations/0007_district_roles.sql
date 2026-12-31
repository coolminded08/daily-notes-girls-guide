-- Migration 0007: Add district-level staff roles (per-district police & local coordinator)
-- Kept in its own migration because Postgres requires enum values to be committed
-- before being referenced in RLS policies.

alter type public.staff_role add value if not exists 'district_police';
alter type public.staff_role add value if not exists 'district_coordinator';
