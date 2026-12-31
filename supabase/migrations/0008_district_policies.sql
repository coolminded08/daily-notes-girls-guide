-- Migration 0008: Add assigned_district to staff_profiles & district-scoped RLS

alter table public.staff_profiles
  add column if not exists assigned_district text null
  check (assigned_district is null or char_length(trim(assigned_district)) between 1 and 64);

create index if not exists staff_profiles_district_role_idx
  on public.staff_profiles (assigned_district, role)
  where active = true;

-- Helper returning the current active aal2 staff member's assigned district
create or replace function private.current_staff_district()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select sp.assigned_district
  from public.staff_profiles sp
  where sp.user_id = (select auth.uid())
    and sp.active = true
    and ((select auth.jwt()) ->> 'aal') = 'aal2';
$$;

revoke all on function private.current_staff_district() from public;
grant execute on function private.current_staff_district() to authenticated;

-- District police / coordinator can view cases either explicitly assigned to them
-- OR matching their assigned_district (case-insensitive). Still requires active + aal2.
create policy cases_select_district_staff
  on public.cases
  for select
  to authenticated
  using (
    private.current_staff_role() in ('district_police', 'district_coordinator')
    and (
      assignee_id = (select auth.uid())
      or (
        private.current_staff_district() is not null
        and lower(district) = lower(private.current_staff_district())
      )
    )
  );

create policy case_messages_select_district_staff
  on public.case_messages
  for select
  to authenticated
  using (
    private.current_staff_role() in ('district_police', 'district_coordinator')
    and exists (
      select 1
      from public.cases c
      where c.id = case_messages.case_id
        and (
          c.assignee_id = (select auth.uid())
          or (
            private.current_staff_district() is not null
            and lower(c.district) = lower(private.current_staff_district())
          )
        )
    )
  );

create policy case_messages_insert_district_staff
  on public.case_messages
  for insert
  to authenticated
  with check (
    private.current_staff_role() in ('district_police', 'district_coordinator')
    and sender_type = 'staff'
    and sender_staff_id = (select auth.uid())
    and exists (
      select 1
      from public.cases c
      where c.id = case_messages.case_id
        and (
          c.assignee_id = (select auth.uid())
          or (
            private.current_staff_district() is not null
            and lower(c.district) = lower(private.current_staff_district())
          )
        )
    )
  );
