-- Phase 2 / Migration 0004: Enable RLS (deny by default), explicit GRANTs, and policies

-- 1. Enable RLS on EVERY table
alter table public.staff_profiles enable row level security;
alter table public.role_change_requests enable row level security;
alter table public.cases enable row level security;
alter table public.case_messages enable row level security;
alter table public.case_events enable row level security;
alter table public.services enable row level security;
alter table public.case_referrals enable row level security;
alter table public.articles enable row level security;
alter table public.article_versions enable row level security;
alter table public.rate_limits enable row level security;
alter table public.audit_log enable row level security;
alter table public.settings enable row level security;

-- 2. Revoke default privileges from PUBLIC, anon, authenticated
revoke all on table public.staff_profiles from public, anon, authenticated;
revoke all on table public.role_change_requests from public, anon, authenticated;
revoke all on table public.cases from public, anon, authenticated;
revoke all on table public.case_messages from public, anon, authenticated;
revoke all on table public.case_events from public, anon, authenticated;
revoke all on table public.services from public, anon, authenticated;
revoke all on table public.case_referrals from public, anon, authenticated;
revoke all on table public.articles from public, anon, authenticated;
revoke all on table public.article_versions from public, anon, authenticated;
revoke all on table public.rate_limits from public, anon, authenticated;
revoke all on table public.audit_log from public, anon, authenticated;
revoke all on table public.settings from public, anon, authenticated;

-- 3. Minimal explicit GRANTs
-- anon: ONLY public published content, active verified services, and public settings keys
grant select on table public.services to anon;
grant select on table public.articles to anon;
grant select on table public.article_versions to anon;
grant select on table public.settings to anon;

-- authenticated: RLS restricts every single row by active profile + aal2 + role
grant select, insert, update on table public.staff_profiles to authenticated;
grant select, insert, update on table public.role_change_requests to authenticated;
grant select, update on table public.cases to authenticated;
grant select, insert on table public.case_messages to authenticated;
grant select, insert on table public.case_events to authenticated;
grant select, insert, update on table public.services to authenticated;
grant select, insert, update on table public.case_referrals to authenticated;
grant select, insert, update on table public.articles to authenticated;
grant select, insert, update on table public.article_versions to authenticated;
grant select on table public.audit_log to authenticated;
grant select, update on table public.settings to authenticated;
-- Intentionally NO grants on rate_limits for anon or authenticated.
-- Intentionally NO update/delete grants on audit_log for ANY role.

-- service_role: explicit grants (used only in narrow server-only code)
grant all on table public.staff_profiles to service_role;
grant all on table public.role_change_requests to service_role;
grant all on table public.cases to service_role;
grant all on table public.case_messages to service_role;
grant all on table public.case_events to service_role;
grant all on table public.services to service_role;
grant all on table public.case_referrals to service_role;
grant all on table public.articles to service_role;
grant all on table public.article_versions to service_role;
grant all on table public.rate_limits to service_role;
grant select, insert on table public.audit_log to service_role;
grant all on table public.settings to service_role;

-- 4. RLS Policies

-- staff_profiles
create policy staff_profiles_select_own
  on public.staff_profiles
  for select
  to authenticated
  using (user_id = (select auth.uid()) and active = true and ((select auth.jwt()) ->> 'aal') = 'aal2');

create policy staff_profiles_select_admin_or_lead
  on public.staff_profiles
  for select
  to authenticated
  using (private.has_any_staff_role(array['admin', 'safeguarding_lead']::public.staff_role[]));

create policy staff_profiles_insert_admin
  on public.staff_profiles
  for insert
  to authenticated
  with check (private.has_staff_role('admin'));

create policy staff_profiles_update_admin
  on public.staff_profiles
  for update
  to authenticated
  using (private.has_staff_role('admin'))
  with check (private.has_staff_role('admin'));

-- role_change_requests (OQ-19)
create policy role_requests_select_admin_or_lead
  on public.role_change_requests
  for select
  to authenticated
  using (private.has_any_staff_role(array['admin', 'safeguarding_lead']::public.staff_role[]));

create policy role_requests_insert_admin
  on public.role_change_requests
  for insert
  to authenticated
  with check (
    private.has_staff_role('admin')
    and requested_by = (select auth.uid())
    and status = 'pending'
  );

create policy role_requests_update_lead
  on public.role_change_requests
  for update
  to authenticated
  using (private.has_staff_role('safeguarding_lead'))
  with check (private.has_staff_role('safeguarding_lead'));

-- cases (admin & editor have NO policies => denied)
create policy cases_select_staff
  on public.cases
  for select
  to authenticated
  using (
    private.has_staff_role('safeguarding_lead')
    or (private.has_staff_role('counsellor') and assignee_id = (select auth.uid()))
    or (private.has_staff_role('doctor') and assignee_id = (select auth.uid()) and case_type = 'health')
  );

create policy cases_update_staff
  on public.cases
  for update
  to authenticated
  using (
    private.has_staff_role('safeguarding_lead')
    or (private.has_staff_role('counsellor') and assignee_id = (select auth.uid()))
    or (private.has_staff_role('doctor') and assignee_id = (select auth.uid()) and case_type = 'health')
  )
  with check (
    private.has_staff_role('safeguarding_lead')
    or (private.has_staff_role('counsellor') and assignee_id = (select auth.uid()))
    or (private.has_staff_role('doctor') and assignee_id = (select auth.uid()) and case_type = 'health')
  );

-- case_messages (admin & editor denied)
create policy case_messages_select_staff
  on public.case_messages
  for select
  to authenticated
  using (private.can_access_case(case_id));

create policy case_messages_insert_staff
  on public.case_messages
  for insert
  to authenticated
  with check (
    private.can_access_case(case_id)
    and sender_type = 'staff'
    and sender_staff_id = (select auth.uid())
  );

-- case_events (admin & editor denied)
create policy case_events_select_staff
  on public.case_events
  for select
  to authenticated
  using (private.can_access_case(case_id));

create policy case_events_insert_staff
  on public.case_events
  for insert
  to authenticated
  with check (
    private.can_access_case(case_id)
    and actor_staff_id = (select auth.uid())
  );

-- case_referrals (OQ-08: RLS matches cases; admin & editor denied)
create policy case_referrals_select_staff
  on public.case_referrals
  for select
  to authenticated
  using (private.can_access_case(case_id));

create policy case_referrals_insert_staff
  on public.case_referrals
  for insert
  to authenticated
  with check (
    private.can_access_case(case_id)
    and created_by = (select auth.uid())
  );

create policy case_referrals_update_staff
  on public.case_referrals
  for update
  to authenticated
  using (private.can_access_case(case_id))
  with check (private.can_access_case(case_id));

-- services
create policy services_select_public_verified
  on public.services
  for select
  to anon
  using (is_active = true and verified_at is not null);

create policy services_select_staff
  on public.services
  for select
  to authenticated
  using (private.is_active_staff_aal2());

create policy services_insert_editor_or_admin
  on public.services
  for insert
  to authenticated
  with check (private.has_any_staff_role(array['editor', 'admin']::public.staff_role[]));

create policy services_update_editor_or_admin
  on public.services
  for update
  to authenticated
  using (private.has_any_staff_role(array['editor', 'admin']::public.staff_role[]))
  with check (private.has_any_staff_role(array['editor', 'admin']::public.staff_role[]));

-- articles
create policy articles_select_public_published
  on public.articles
  for select
  to anon
  using (published_version_id is not null);

create policy articles_select_staff
  on public.articles
  for select
  to authenticated
  using (
    private.has_any_staff_role(array['editor', 'admin']::public.staff_role[])
    or (private.is_active_staff_aal2() and published_version_id is not null)
  );

create policy articles_insert_editor_or_admin
  on public.articles
  for insert
  to authenticated
  with check (private.has_any_staff_role(array['editor', 'admin']::public.staff_role[]));

create policy articles_update_editor_or_admin
  on public.articles
  for update
  to authenticated
  using (private.has_any_staff_role(array['editor', 'admin']::public.staff_role[]))
  with check (private.has_any_staff_role(array['editor', 'admin']::public.staff_role[]));

-- article_versions
create policy article_versions_select_public_published
  on public.article_versions
  for select
  to anon
  using (state = 'published');

create policy article_versions_select_staff
  on public.article_versions
  for select
  to authenticated
  using (
    private.has_any_staff_role(array['editor', 'admin']::public.staff_role[])
    or (private.has_staff_role('doctor') and state in ('in_review', 'published'))
    or (private.is_active_staff_aal2() and state = 'published')
  );

create policy article_versions_insert_editor_or_admin
  on public.article_versions
  for insert
  to authenticated
  with check (
    private.has_any_staff_role(array['editor', 'admin']::public.staff_role[])
    and author_id = (select auth.uid())
  );

create policy article_versions_update_editor_or_admin
  on public.article_versions
  for update
  to authenticated
  using (private.has_any_staff_role(array['editor', 'admin']::public.staff_role[]))
  with check (private.has_any_staff_role(array['editor', 'admin']::public.staff_role[]));

-- audit_log (append-only; read by admin and safeguarding_lead only)
create policy audit_log_select_admin_or_lead
  on public.audit_log
  for select
  to authenticated
  using (private.has_any_staff_role(array['admin', 'safeguarding_lead']::public.staff_role[]));

-- settings
create policy settings_select_public_keys
  on public.settings
  for select
  to anon
  using (key in ('service_hours', 'reply_targets_minutes'));

create policy settings_select_staff
  on public.settings
  for select
  to authenticated
  using (private.is_active_staff_aal2());

create policy settings_update_admin
  on public.settings
  for update
  to authenticated
  using (private.has_staff_role('admin'))
  with check (private.has_staff_role('admin'));
