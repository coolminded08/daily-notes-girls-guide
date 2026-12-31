-- Migration 0011: Explicit user-initiated SOS alerts (Web & APK ready)
-- Auto-dispatches to up to 3 active district_police officers + admin + safeguarding_lead.
-- Note: Dev prototype stores alerts in DB; real emergency out-of-band SMS/push requires provider (OQ-06).

create table public.sos_alerts (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(trim(message)) between 2 and 1000),
  district text null check (district is null or char_length(trim(district)) between 1 and 64),
  latitude double precision null check (latitude is null or (latitude between -90 and 90)),
  longitude double precision null check (longitude is null or (longitude between -180 and 180)),
  accuracy_meters double precision null check (accuracy_meters is null or accuracy_meters >= 0),
  source text not null default 'web' check (source in ('web', 'apk')),
  dispatched_officer_ids uuid[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'acknowledged', 'resolved')),
  acknowledged_by uuid null references public.staff_profiles (user_id) on delete set null,
  acknowledged_at timestamptz null,
  created_at timestamptz not null default now()
);

create index sos_alerts_status_created_idx
  on public.sos_alerts (status, created_at desc);

alter table public.sos_alerts enable row level security;

revoke all on table public.sos_alerts from public, anon, authenticated;
grant select, update on table public.sos_alerts to authenticated;
grant all on table public.sos_alerts to service_role;

-- Admin & safeguarding_lead (aal2) see all SOS alerts; dispatched district_police see theirs.
create policy sos_alerts_select_recipients
  on public.sos_alerts
  for select
  to authenticated
  using (
    private.current_staff_role() in ('admin', 'safeguarding_lead')
    or (
      private.current_staff_role() = 'district_police'
      and (select auth.uid()) = any(dispatched_officer_ids)
    )
  );

create policy sos_alerts_update_recipients
  on public.sos_alerts
  for update
  to authenticated
  using (
    private.current_staff_role() in ('admin', 'safeguarding_lead')
    or (
      private.current_staff_role() = 'district_police'
      and (select auth.uid()) = any(dispatched_officer_ids)
    )
  )
  with check (
    private.current_staff_role() in ('admin', 'safeguarding_lead')
    or (
      private.current_staff_role() = 'district_police'
      and (select auth.uid()) = any(dispatched_officer_ids)
    )
  );
