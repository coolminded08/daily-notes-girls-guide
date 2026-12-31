-- Phase 2 / Migration 0003: Security definer helpers & OQ-19 / audit triggers

-- Returns the caller's role ONLY if they have an active staff_profiles row
-- AND MFA level aal2. Roles never come from editable user_metadata.
create or replace function private.current_staff_role()
returns public.staff_role
language sql
stable
security definer
set search_path = ''
as $$
  select sp.role
  from public.staff_profiles sp
  where sp.user_id = (select auth.uid())
    and sp.active = true
    and ((select auth.jwt()) ->> 'aal') = 'aal2'
  limit 1;
$$;

revoke all on function private.current_staff_role() from public;
grant execute on function private.current_staff_role() to authenticated;

create or replace function private.is_active_staff_aal2()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.current_staff_role() is not null;
$$;

revoke all on function private.is_active_staff_aal2() from public;
grant execute on function private.is_active_staff_aal2() to authenticated;

create or replace function private.has_staff_role(required public.staff_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.current_staff_role() = required;
$$;

revoke all on function private.has_staff_role(public.staff_role) from public;
grant execute on function private.has_staff_role(public.staff_role) to authenticated;

create or replace function private.has_any_staff_role(required public.staff_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.current_staff_role() = any (required);
$$;

revoke all on function private.has_any_staff_role(public.staff_role[]) from public;
grant execute on function private.has_any_staff_role(public.staff_role[]) to authenticated;

-- Append-only audit log guard
create or replace function private.audit_immutable()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception 'audit_log is append-only: % is forbidden', tg_op
    using errcode = '42501';
end;
$$;

revoke all on function private.audit_immutable() from public;

create trigger audit_log_no_update_delete
  before update or delete on public.audit_log
  for each row execute function private.audit_immutable();

-- Helper: check whether caller can access a given case row (used by RLS on child tables)
create or replace function private.can_access_case(target_case_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.cases c
    where c.id = target_case_id
      and (
        private.current_staff_role() = 'safeguarding_lead'
        or (
          private.current_staff_role() = 'counsellor'
          and c.assignee_id = (select auth.uid())
        )
        or (
          private.current_staff_role() = 'doctor'
          and c.assignee_id = (select auth.uid())
          and c.case_type = 'health'
        )
      )
  );
$$;

revoke all on function private.can_access_case(uuid) from public;
grant execute on function private.can_access_case(uuid) to authenticated;

-- OQ-19: Prevent self role changes and direct assignment of sensitive roles
create or replace function private.enforce_staff_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_uid uuid := (select auth.uid());
  applying_approved text := current_setting('app.applying_approved_role_request', true);
begin
  -- Allow manual bootstrap / postgres / service_role where auth.uid() is null.
  if caller_uid is null then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if new.role in ('safeguarding_lead', 'counsellor', 'doctor') then
      raise exception
        'Granting sensitive role % requires a two-person approved role_change_request',
        new.role
        using errcode = '42501';
    end if;
    return new;
  end if;

  -- UPDATE
  if new.role is distinct from old.role then
    if new.user_id = caller_uid then
      raise exception 'Users cannot change their own role'
        using errcode = '42501';
    end if;

    if new.role in ('safeguarding_lead', 'counsellor', 'doctor')
       and applying_approved is distinct from 'true' then
      raise exception
        'Granting sensitive role % requires approval from an existing safeguarding_lead',
        new.role
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_staff_role_change() from public;

create trigger staff_profiles_enforce_role_change
  before insert or update on public.staff_profiles
  for each row execute function private.enforce_staff_role_change();

-- OQ-19: Write every staff role/activation change to append-only audit_log
create or replace function private.audit_staff_profile_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_uid uuid := (select auth.uid());
  caller_role public.staff_role := private.current_staff_role();
begin
  if tg_op = 'INSERT' then
    insert into public.audit_log (actor_id, actor_role, action, target_table, target_id)
    values (caller_uid, caller_role, 'staff.created', 'staff_profiles', new.user_id::text);
  elsif new.role is distinct from old.role then
    insert into public.audit_log (actor_id, actor_role, action, target_table, target_id)
    values (
      caller_uid,
      caller_role,
      'staff.role_changed:' || old.role::text || '->' || new.role::text,
      'staff_profiles',
      new.user_id::text
    );
  elsif new.active is distinct from old.active then
    insert into public.audit_log (actor_id, actor_role, action, target_table, target_id)
    values (
      caller_uid,
      caller_role,
      case when new.active then 'staff.activated' else 'staff.deactivated' end,
      'staff_profiles',
      new.user_id::text
    );
  end if;

  return new;
end;
$$;

revoke all on function private.audit_staff_profile_change() from public;

create trigger staff_profiles_audit_change
  after insert or update on public.staff_profiles
  for each row execute function private.audit_staff_profile_change();

-- OQ-19: Enforce two-person safeguarding_lead approval on role_change_requests
create or replace function private.enforce_role_request_decision()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_uid uuid := (select auth.uid());
  caller_role public.staff_role := private.current_staff_role();
begin
  if caller_uid is null then
    return new;
  end if;

  if old.status <> 'pending' then
    raise exception 'Only pending role_change_requests can be updated'
      using errcode = '42501';
  end if;

  -- Prevent mutating immutable request fields
  if new.target_user_id <> old.target_user_id
     or new.requested_role <> old.requested_role
     or new.requested_by <> old.requested_by then
    raise exception 'Request target, role, and requester are immutable'
      using errcode = '42501';
  end if;

  if new.status in ('approved', 'rejected') then
    if caller_role is distinct from 'safeguarding_lead' then
      raise exception 'Only an active safeguarding_lead (aal2) can approve or reject role requests'
        using errcode = '42501';
    end if;

    if caller_uid = old.requested_by or caller_uid = old.target_user_id then
      raise exception 'Second-person approval required: requester and target cannot decide'
        using errcode = '42501';
    end if;

    new.approved_by := caller_uid;
    new.decided_at := now();
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_role_request_decision() from public;

create trigger role_change_requests_enforce_decision
  before update on public.role_change_requests
  for each row execute function private.enforce_role_request_decision();

-- OQ-19: Apply approved role change automatically
create or replace function private.apply_approved_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status = 'pending' and new.status = 'approved' then
    perform set_config('app.applying_approved_role_request', 'true', true);
    update public.staff_profiles
    set role = new.requested_role
    where user_id = new.target_user_id;
    perform set_config('app.applying_approved_role_request', 'false', true);
  end if;
  return new;
end;
$$;

revoke all on function private.apply_approved_role_change() from public;

create trigger role_change_requests_apply_approved
  after update on public.role_change_requests
  for each row execute function private.apply_approved_role_change();
