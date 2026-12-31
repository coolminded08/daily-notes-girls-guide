-- Phase 2 / Migration 0002: Core tables, constraints, and indexes

-- 1. Staff profiles (roles live ONLY here, never in user_metadata)
create table public.staff_profiles (
  user_id uuid primary key references auth.users (id) on delete restrict,
  role public.staff_role not null,
  active boolean not null default false,
  display_label text not null check (char_length(trim(display_label)) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index staff_profiles_role_active_idx
  on public.staff_profiles (role, active);

create trigger staff_profiles_set_updated_at
  before update on public.staff_profiles
  for each row execute function private.set_updated_at();

-- 2. Two-person role change requests (OQ-19)
create table public.role_change_requests (
  id uuid primary key default gen_random_uuid(),
  target_user_id uuid not null references public.staff_profiles (user_id) on delete restrict,
  requested_role public.staff_role not null,
  requested_by uuid not null references public.staff_profiles (user_id) on delete restrict,
  approved_by uuid null references public.staff_profiles (user_id) on delete restrict,
  status public.role_request_status not null default 'pending',
  created_at timestamptz not null default now(),
  decided_at timestamptz null,
  constraint role_req_no_self_request check (requested_by <> target_user_id),
  constraint role_req_second_person_approver check (
    approved_by is null or (approved_by <> requested_by and approved_by <> target_user_id)
  ),
  constraint role_req_approved_complete check (
    status <> 'approved' or (approved_by is not null and decided_at is not null)
  )
);

create index role_change_requests_status_created_idx
  on public.role_change_requests (status, created_at desc);

create index role_change_requests_target_idx
  on public.role_change_requests (target_user_id, status);

-- 3. Cases (doctor questions use case_type = 'health')
create table public.cases (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique check (char_length(code_hash) >= 32),
  secret_hash text not null check (char_length(secret_hash) >= 32),
  case_type public.case_type not null,
  priority public.case_priority null,
  self_reported_urgent boolean not null default false,
  age_band public.age_band null,
  status public.case_status not null default 'new',
  assignee_id uuid null references public.staff_profiles (user_id) on delete set null,
  district text null check (district is null or char_length(trim(district)) between 1 and 64),
  contact_preference public.contact_preference not null default 'case_code_only',
  first_staff_reply_at timestamptz null,
  escalated_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  closed_at timestamptz null,
  constraint cases_closed_at_consistency check (
    (status = 'closed' and closed_at is not null) or (status <> 'closed')
  )
);

create index cases_status_priority_created_idx
  on public.cases (status, priority, created_at);

create index cases_assignee_status_idx
  on public.cases (assignee_id, status);

create index cases_type_status_idx
  on public.cases (case_type, status);

create index cases_pending_escalation_idx
  on public.cases (created_at)
  where escalated_at is null
    and first_staff_reply_at is null
    and status in ('new', 'open')
    and (priority = 'urgent' or self_reported_urgent = true);

create trigger cases_set_updated_at
  before update on public.cases
  for each row execute function private.set_updated_at();

-- 4. Encrypted case messages (AES-256-GCM; AAD binds case_id, id, key_version)
create table public.case_messages (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases (id) on delete restrict,
  sender_type public.sender_type not null,
  sender_staff_id uuid null references public.staff_profiles (user_id) on delete set null,
  ciphertext bytea not null check (octet_length(ciphertext) >= 16),
  iv bytea not null check (octet_length(iv) = 12),
  key_version integer not null check (key_version >= 1),
  created_at timestamptz not null default now(),
  constraint case_messages_sender_check check (
    (sender_type = 'staff' and sender_staff_id is not null)
    or (sender_type <> 'staff' and sender_staff_id is null)
  )
);

create index case_messages_case_created_idx
  on public.case_messages (case_id, created_at asc);

-- 5. Case events (no sensitive free text)
create table public.case_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases (id) on delete restrict,
  actor_staff_id uuid null references public.staff_profiles (user_id) on delete set null,
  event_type text not null check (
    event_type in (
      'created',
      'triaged',
      'assigned',
      'status_changed',
      'escalated',
      'replied',
      'referral'
    )
  ),
  from_value text null check (from_value is null or char_length(from_value) <= 64),
  to_value text null check (to_value is null or char_length(to_value) <= 64),
  created_at timestamptz not null default now()
);

create index case_events_case_created_idx
  on public.case_events (case_id, created_at desc);

-- Idempotency guarantee for pg_cron urgent case escalation
create unique index case_events_single_escalation_idx
  on public.case_events (case_id, event_type)
  where event_type = 'escalated';

-- 6. Service directory
create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 160),
  district text not null check (char_length(trim(district)) between 1 and 64),
  need_category text not null check (char_length(trim(need_category)) between 1 and 64),
  phone text null check (phone is null or char_length(trim(phone)) between 3 and 32),
  address_public text null check (address_public is null or char_length(address_public) <= 400),
  is_active boolean not null default true,
  verified_at timestamptz null,
  verified_by uuid null references public.staff_profiles (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index services_district_need_active_idx
  on public.services (district, need_category)
  where is_active = true;

create index services_verified_at_idx
  on public.services (verified_at);

create trigger services_set_updated_at
  before update on public.services
  for each row execute function private.set_updated_at();

-- 7. Case referrals (OQ-08, SRS FR-16) — no free text
create table public.case_referrals (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases (id) on delete restrict,
  service_id uuid not null references public.services (id) on delete restrict,
  status public.referral_status not null default 'planned',
  created_by uuid not null references public.staff_profiles (user_id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index case_referrals_case_created_idx
  on public.case_referrals (case_id, created_at desc);

create index case_referrals_service_status_idx
  on public.case_referrals (service_id, status);

create trigger case_referrals_set_updated_at
  before update on public.case_referrals
  for each row execute function private.set_updated_at();

-- 8. Library articles & translated versions
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text not null check (char_length(trim(category)) between 1 and 64),
  published_version_id uuid null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function private.set_updated_at();

create table public.article_versions (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles (id) on delete restrict,
  locale public.locale_code not null,
  title text not null check (char_length(trim(title)) between 1 and 200),
  summary text not null check (char_length(trim(summary)) between 1 and 500),
  body_md text not null check (char_length(body_md) >= 1),
  image_public_id text null check (image_public_id is null or char_length(image_public_id) <= 200),
  state public.article_state not null default 'draft',
  author_id uuid not null references public.staff_profiles (user_id) on delete restrict,
  reviewer_id uuid null references public.staff_profiles (user_id) on delete set null,
  reviewed_at timestamptz null,
  next_review_due_at timestamptz null,
  published_at timestamptz null,
  created_at timestamptz not null default now(),
  constraint article_versions_publish_reviewed check (
    state <> 'published' or (reviewer_id is not null and reviewed_at is not null and published_at is not null)
  )
);

alter table public.articles
  add constraint articles_published_version_fk
  foreign key (published_version_id)
  references public.article_versions (id)
  on delete set null;

create index article_versions_article_locale_state_idx
  on public.article_versions (article_id, locale, state);

create index article_versions_review_due_idx
  on public.article_versions (next_review_due_at)
  where state = 'published';

-- 9. Rate limits (keyed, rotating IP hash only — never raw IPs)
create table public.rate_limits (
  id uuid primary key default gen_random_uuid(),
  key_hash text not null check (char_length(key_hash) >= 32),
  window_start timestamptz not null,
  request_count integer not null default 1 check (request_count >= 1),
  expires_at timestamptz not null,
  constraint rate_limits_key_window_unique unique (key_hash, window_start)
);

create index rate_limits_expires_at_idx
  on public.rate_limits (expires_at);

-- 10. Append-only audit log (no case text ever stored)
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid null references public.staff_profiles (user_id) on delete set null,
  actor_role public.staff_role null,
  action text not null check (char_length(trim(action)) between 1 and 80),
  target_table text not null check (char_length(trim(target_table)) between 1 and 64),
  target_id text null check (target_id is null or char_length(target_id) <= 80),
  created_at timestamptz not null default now()
);

create index audit_log_created_at_idx
  on public.audit_log (created_at desc);

create index audit_log_actor_idx
  on public.audit_log (actor_id, created_at desc);

-- 11. Settings (service hours, reply targets, escalation threshold)
create table public.settings (
  key text primary key check (char_length(trim(key)) between 1 and 64),
  value jsonb not null,
  updated_by uuid null references public.staff_profiles (user_id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function private.set_updated_at();
