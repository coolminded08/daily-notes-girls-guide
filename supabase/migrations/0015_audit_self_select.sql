-- Migration 0015: Allow active aal2 staff members to view ONLY their own audit_log rows.
-- Admins & safeguarding_leads continue to see all rows via existing policy.

create policy audit_log_select_own
  on public.audit_log
  for select
  to authenticated
  using (
    actor_id = (select auth.uid())
    and private.is_active_staff_aal2()
  );
