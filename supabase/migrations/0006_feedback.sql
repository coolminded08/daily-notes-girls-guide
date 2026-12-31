-- Phase 9 / Migration 0006: Anonymous site feedback table (non-emergency)
-- No name, email, phone, or IP stored. Admin & safeguarding_lead (aal2) read-only.

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  category text not null check (
    category in ('bug', 'suggestion', 'content', 'safety_idea', 'other')
  ),
  rating smallint null check (rating is null or rating between 1 and 5),
  message text not null check (char_length(trim(message)) between 5 and 1000),
  locale public.locale_code not null default 'en',
  created_at timestamptz not null default now()
);

create index feedback_created_at_idx
  on public.feedback (created_at desc);

alter table public.feedback enable row level security;

revoke all on table public.feedback from public, anon, authenticated;
grant select on table public.feedback to authenticated;

-- Only active admin or safeguarding_lead with MFA (aal2) can read feedback.
-- Submissions run server-side via SUPABASE_SECRET_KEY after Zod + rate limit.
create policy feedback_select_admin_or_lead
  on public.feedback
  for select
  to authenticated
  using (private.current_staff_role() in ('admin', 'safeguarding_lead'));
