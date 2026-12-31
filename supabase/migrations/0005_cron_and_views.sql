-- Phase 2 / Migration 0005: Views (90-day staleness flag) & pg_cron jobs

-- Public view: active, verified services with 90-day staleness flag
create or replace view public.services_public
with (security_invoker = true)
as
select
  id,
  name,
  district,
  need_category,
  phone,
  address_public,
  verified_at,
  (verified_at is null or verified_at < now() - interval '90 days') as needs_reverification
from public.services
where is_active = true
  and verified_at is not null;

revoke all on public.services_public from public;
grant select on public.services_public to anon, authenticated;

-- Staff view: all services with 90-day staleness flag (respects RLS)
create or replace view public.services_with_staleness
with (security_invoker = true)
as
select
  id,
  name,
  district,
  need_category,
  phone,
  address_public,
  is_active,
  verified_at,
  verified_by,
  (verified_at is null or verified_at < now() - interval '90 days') as needs_reverification,
  created_at,
  updated_at
from public.services;

revoke all on public.services_with_staleness from public, anon;
grant select on public.services_with_staleness to authenticated;

-- Idempotent escalation job for unanswered urgent or self_reported_urgent cases (OQ-03)
create or replace function private.escalate_unanswered_urgent_cases()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  threshold_minutes integer := 15;
  escalated_count integer := 0;
  rec record;
  inserted_event_id uuid;
begin
  select coalesce((value ->> 'urgent_minutes')::integer, 15)
  into threshold_minutes
  from public.settings
  where key = 'escalation_minutes';

  for rec in
    select c.id
    from public.cases c
    where c.escalated_at is null
      and c.first_staff_reply_at is null
      and c.status in ('new', 'open')
      and (c.priority = 'urgent' or c.self_reported_urgent = true)
      and c.created_at <= now() - make_interval(mins => greatest(threshold_minutes, 1))
    for update skip locked
  loop
    inserted_event_id := null;

    insert into public.case_events (case_id, actor_staff_id, event_type, from_value, to_value)
    values (rec.id, null, 'escalated', 'unanswered', 'safeguarding_lead')
    on conflict (case_id, event_type) where event_type = 'escalated'
    do nothing
    returning id into inserted_event_id;

    if inserted_event_id is not null then
      update public.cases
      set escalated_at = now()
      where id = rec.id
        and escalated_at is null;

      insert into public.audit_log (actor_id, actor_role, action, target_table, target_id)
      values (null, null, 'case.escalate', 'cases', rec.id::text);

      escalated_count := escalated_count + 1;
    end if;
  end loop;

  return escalated_count;
end;
$$;

revoke all on function private.escalate_unanswered_urgent_cases() from public;

-- Hourly purge of expired rate_limits rows (OQ-13)
create or replace function private.purge_expired_rate_limits()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_count integer := 0;
begin
  delete from public.rate_limits
  where expires_at < now();

  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function private.purge_expired_rate_limits() from public;

-- Schedule pg_cron jobs idempotently
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule(
      'escalate_unanswered_urgent_cases',
      '*/5 * * * *',
      $job$select private.escalate_unanswered_urgent_cases();$job$
    );

    perform cron.schedule(
      'purge_expired_rate_limits',
      '0 * * * *',
      $job$select private.purge_expired_rate_limits();$job$
    );
  end if;
end;
$$;
