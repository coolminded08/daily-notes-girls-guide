-- Phase 2 / Migration 0001: Private schema, extensions, and enums

create schema if not exists private;
revoke all on schema private from public;
revoke all on schema private from anon;
revoke all on schema private from authenticated;

-- Extensions (pgcrypto for gen_random_uuid, pg_cron for scheduled escalation/cleanup)
create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_cron with schema extensions;

-- Enums
create type public.staff_role as enum (
  'counsellor',
  'doctor',
  'safeguarding_lead',
  'editor',
  'admin'
);

create type public.case_type as enum (
  'safety',
  'health',
  'violence',
  'online_abuse',
  'marriage',
  'rights',
  'other'
);

-- OQ-03: cases.priority is NULL until a human triages.
create type public.case_priority as enum (
  'routine',
  'high',
  'urgent'
);

create type public.case_status as enum (
  'new',
  'open',
  'awaiting_girl',
  'referred',
  'closed'
);

create type public.sender_type as enum (
  'girl',
  'staff',
  'system'
);

-- OQ-08: Case referral tracking (SRS FR-16)
create type public.referral_status as enum (
  'planned',
  'made',
  'acknowledged',
  'completed',
  'declined',
  'cancelled'
);

-- OQ-19: Two-person role change approval
create type public.role_request_status as enum (
  'pending',
  'approved',
  'rejected',
  'cancelled'
);

-- OQ-18: Optional age band — never drives automated decisions
create type public.age_band as enum (
  'under_18',
  '18_to_24',
  'prefer_not_to_say'
);

create type public.article_state as enum (
  'draft',
  'in_review',
  'published',
  'archived'
);

create type public.locale_code as enum (
  'en',
  'ur',
  'ks',
  'hi'
);

create type public.contact_preference as enum (
  'none',
  'case_code_only',
  'safe_phone_window'
);

-- Generic updated_at trigger helper
create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public;
