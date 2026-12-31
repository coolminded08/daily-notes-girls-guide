begin;
select plan(38);

-- Setup fake auth users (never real people)
insert into auth.users (id, email) values
  ('10000000-0000-0000-0000-000000000001', 'lead1@example.test'),
  ('10000000-0000-0000-0000-000000000002', 'lead2@example.test'),
  ('10000000-0000-0000-0000-000000000003', 'counsellor1@example.test'),
  ('10000000-0000-0000-0000-000000000004', 'counsellor2@example.test'),
  ('10000000-0000-0000-0000-000000000005', 'doctor1@example.test'),
  ('10000000-0000-0000-0000-000000000006', 'editor1@example.test'),
  ('10000000-0000-0000-0000-000000000007', 'admin1@example.test'),
  ('10000000-0000-0000-0000-000000000008', 'inactive1@example.test');

-- Manual bootstrap of staff_profiles (auth.uid() is null here)
insert into public.staff_profiles (user_id, role, active, display_label) values
  ('10000000-0000-0000-0000-000000000001', 'safeguarding_lead', true, 'Lead A'),
  ('10000000-0000-0000-0000-000000000002', 'safeguarding_lead', true, 'Lead B'),
  ('10000000-0000-0000-0000-000000000003', 'counsellor', true, 'Counsellor A'),
  ('10000000-0000-0000-0000-000000000004', 'counsellor', true, 'Counsellor B'),
  ('10000000-0000-0000-0000-000000000005', 'doctor', true, 'Doctor A'),
  ('10000000-0000-0000-0000-000000000006', 'editor', true, 'Editor A'),
  ('10000000-0000-0000-0000-000000000007', 'admin', true, 'Admin A'),
  ('10000000-0000-0000-0000-000000000008', 'counsellor', false, 'Inactive Counsellor');

-- Seed fake services (1 fresh verified, 1 stale > 90 days, 1 unverified)
insert into public.services (id, name, district, need_category, phone, is_active, verified_at, verified_by) values
  ('20000000-0000-0000-0000-000000000001', 'Fresh Clinic', 'Srinagar', 'clinic', '0000000001', true, now() - interval '10 days', '10000000-0000-0000-0000-000000000006'),
  ('20000000-0000-0000-0000-000000000002', 'Stale Clinic', 'Budgam', 'clinic', '0000000002', true, now() - interval '95 days', '10000000-0000-0000-0000-000000000006'),
  ('20000000-0000-0000-0000-000000000003', 'Unverified Clinic', 'Budgam', 'clinic', '0000000003', true, null, null);

-- Seed fake articles (1 published, 1 draft)
insert into public.articles (id, slug, category) values
  ('30000000-0000-0000-0000-000000000001', 'published-guide', 'health'),
  ('30000000-0000-0000-0000-000000000002', 'draft-guide', 'rights');

insert into public.article_versions (
  id, article_id, locale, title, summary, body_md, state, author_id, reviewer_id, reviewed_at, published_at
) values
  ('31000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'en', 'Published Title', 'Summary', 'Body', 'published', '10000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000005', now(), now()),
  ('31000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'en', 'Draft Title', 'Summary', 'Body', 'draft', '10000000-0000-0000-0000-000000000006', null, null, null);

update public.articles
set published_version_id = '31000000-0000-0000-0000-000000000001'
where id = '30000000-0000-0000-0000-000000000001';

-- Seed fake cases
-- c1: safety assigned to counsellor1, priority urgent, old (>15m)
-- c2: health assigned to doctor1, self_reported_urgent = true, priority NULL, old (>15m)
-- c3: violence assigned to doctor1 (doctor must NOT see non-health!)
-- c4: safety assigned to counsellor2
insert into public.cases (
  id, code_hash, secret_hash, case_type, priority, self_reported_urgent, status, assignee_id, created_at
) values
  ('40000000-0000-0000-0000-000000000001', repeat('a', 64), repeat('b', 64), 'safety', 'urgent', false, 'new', '10000000-0000-0000-0000-000000000003', now() - interval '30 minutes'),
  ('40000000-0000-0000-0000-000000000002', repeat('c', 64), repeat('d', 64), 'health', null, true, 'new', '10000000-0000-0000-0000-000000000005', now() - interval '30 minutes'),
  ('40000000-0000-0000-0000-000000000003', repeat('e', 64), repeat('f', 64), 'violence', 'high', false, 'open', '10000000-0000-0000-0000-000000000005', now() - interval '5 minutes'),
  ('40000000-0000-0000-0000-000000000004', repeat('1', 64), repeat('2', 64), 'safety', 'routine', false, 'open', '10000000-0000-0000-0000-000000000004', now() - interval '5 minutes');

insert into public.case_messages (id, case_id, sender_type, ciphertext, iv, key_version) values
  ('41000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 'girl', decode(repeat('aa', 24), 'hex'), decode(repeat('11', 12), 'hex'), 1),
  ('41000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', 'girl', decode(repeat('bb', 24), 'hex'), decode(repeat('22', 12), 'hex'), 1),
  ('41000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000003', 'girl', decode(repeat('cc', 24), 'hex'), decode(repeat('33', 12), 'hex'), 1),
  ('41000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000004', 'girl', decode(repeat('dd', 24), 'hex'), decode(repeat('44', 12), 'hex'), 1);

insert into public.case_referrals (id, case_id, service_id, status, created_by) values
  ('42000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'planned', '10000000-0000-0000-0000-000000000003'),
  ('42000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'made', '10000000-0000-0000-0000-000000000005'),
  ('42000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000001', 'made', '10000000-0000-0000-0000-000000000004');

-- Seed fake rate_limits (1 expired, 1 active)
insert into public.rate_limits (key_hash, window_start, request_count, expires_at) values
  (repeat('x', 64), now() - interval '2 hours', 3, now() - interval '1 hour'),
  (repeat('y', 64), now(), 1, now() + interval '1 hour');

-- Seed one initial audit_log test row
insert into public.audit_log (actor_id, actor_role, action, target_table, target_id) values
  ('10000000-0000-0000-0000-000000000001', 'safeguarding_lead', 'test.seed', 'cases', '40000000-0000-0000-0000-000000000001');

-- 1-3: Schema constraint & cron tests (as superuser)
select is(
  (select count(*)::int from public.services_public where needs_reverification = true),
  1,
  'services_public flags the service unverified for >90 days'
);

select throws_ok(
  $$
    insert into public.article_versions (article_id, locale, title, summary, body_md, state, author_id)
    values ('30000000-0000-0000-0000-000000000002', 'en', 'Bad Pub', 'S', 'B', 'published', '10000000-0000-0000-0000-000000000006')
  $$,
  '23514',
  null,
  'article_versions cannot be published without reviewer_id, reviewed_at, and published_at'
);

select throws_ok(
  $$ update public.audit_log set action = 'tampered' where action = 'test.seed' $$,
  '42501',
  null,
  'audit_log blocks UPDATE'
);

select throws_ok(
  $$ delete from public.audit_log where action = 'test.seed' $$,
  '42501',
  null,
  'audit_log blocks DELETE'
);

select is(
  private.escalate_unanswered_urgent_cases(),
  2,
  'escalation job escalates both priority=urgent and self_reported_urgent=true cases'
);

select is(
  private.escalate_unanswered_urgent_cases(),
  0,
  'escalation job is idempotent on second run'
);

select is(
  private.purge_expired_rate_limits(),
  1,
  'purge_expired_rate_limits deletes only expired rows'
);

-- 8-15: ANON role checks
set local role anon;
select throws_ok($$ select count(*) from public.cases $$, '42501', null, 'anon cannot select cases');
select throws_ok($$ select count(*) from public.case_messages $$, '42501', null, 'anon cannot select case_messages');
select throws_ok($$ select count(*) from public.case_events $$, '42501', null, 'anon cannot select case_events');
select throws_ok($$ select count(*) from public.case_referrals $$, '42501', null, 'anon cannot select case_referrals');
select throws_ok($$ select count(*) from public.staff_profiles $$, '42501', null, 'anon cannot select staff_profiles');
select throws_ok($$ select count(*) from public.audit_log $$, '42501', null, 'anon cannot select audit_log');
select throws_ok($$ select count(*) from public.rate_limits $$, '42501', null, 'anon cannot select rate_limits');
select is((select count(*)::int from public.article_versions), 1, 'anon sees only published article_versions');
select is((select count(*)::int from public.services), 2, 'anon sees only active verified services');
select is((select count(*)::int from public.settings), 2, 'anon sees only public settings keys');
reset role;

-- 18-19: AAL1 (no MFA) staff denied on cases
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000001","aal":"aal1"}', true);
select is((select count(*)::int from public.cases), 0, 'safeguarding_lead at aal1 cannot see cases');

-- Inactive staff denied even at aal2
select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000008","aal":"aal2"}', true);
select is((select count(*)::int from public.cases), 0, 'deactivated staff at aal2 cannot see cases');

-- 20-23: COUNSELLOR 1 (aal2) sees ONLY assigned case c1
select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000003","aal":"aal2"}', true);
select is((select count(*)::int from public.cases), 1, 'counsellor1 sees only 1 assigned case');
select is((select count(*)::int from public.case_messages), 1, 'counsellor1 sees only assigned case messages');
select is((select count(*)::int from public.case_referrals), 1, 'counsellor1 sees only assigned case referrals');
select is((select count(*)::int from public.audit_log), 0, 'counsellor1 cannot read audit_log');

-- 24-26: DOCTOR 1 (aal2) sees ONLY assigned health case c2 (NOT violence case c3)
select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000005","aal":"aal2"}', true);
select is((select count(*)::int from public.cases), 1, 'doctor1 sees only assigned health case');
select is((select id from public.cases), '40000000-0000-0000-0000-000000000002'::uuid, 'doctor1 does not see assigned violence case');
select is((select count(*)::int from public.case_referrals), 1, 'doctor1 sees only assigned health case referrals');

-- 27-30: SAFEGUARDING LEAD 1 (aal2) sees ALL cases, messages, referrals, and audit_log
select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000001","aal":"aal2"}', true);
select is((select count(*)::int from public.cases), 4, 'safeguarding_lead sees all 4 cases');
select is((select count(*)::int from public.case_messages), 4, 'safeguarding_lead sees all 4 case_messages');
select is((select count(*)::int from public.case_referrals), 3, 'safeguarding_lead sees all 3 case_referrals');
select ok((select count(*)::int from public.audit_log) >= 3, 'safeguarding_lead can read audit_log');

-- 31-33: EDITOR (aal2) cannot see any case data or audit_log
select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000006","aal":"aal2"}', true);
select is((select count(*)::int from public.cases), 0, 'editor cannot read cases');
select is((select count(*)::int from public.case_messages), 0, 'editor cannot read case_messages');
select is((select count(*)::int from public.case_referrals), 0, 'editor cannot read case_referrals');

-- 34-38: ADMIN (aal2) cannot read cases & OQ-19 privilege escalation controls
select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000007","aal":"aal2"}', true);
select is((select count(*)::int from public.cases), 0, 'admin cannot read cases');
select is((select count(*)::int from public.case_messages), 0, 'admin cannot read case_messages');
select throws_ok(
  $$ update public.staff_profiles set role = 'editor' where user_id = '10000000-0000-0000-0000-000000000007' $$,
  '42501',
  null,
  'OQ-19: admin cannot change their own role'
);
select throws_ok(
  $$ update public.staff_profiles set role = 'safeguarding_lead' where user_id = '10000000-0000-0000-0000-000000000006' $$,
  '42501',
  null,
  'OQ-19: admin cannot directly grant safeguarding_lead without second-person approval'
);

-- Admin creates a valid role_change_request to promote editor -> counsellor
insert into public.role_change_requests (id, target_user_id, requested_role, requested_by)
values ('50000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000006', 'counsellor', '10000000-0000-0000-0000-000000000007');

-- Existing safeguarding_lead approves it (second person)
select set_config('request.jwt.claims', '{"sub":"10000000-0000-0000-0000-000000000001","aal":"aal2"}', true);
update public.role_change_requests
set status = 'approved'
where id = '50000000-0000-0000-0000-000000000001';

select is(
  (select role::text from public.staff_profiles where user_id = '10000000-0000-0000-0000-000000000006'),
  'counsellor',
  'OQ-19: second-person safeguarding_lead approval promotes editor to counsellor'
);

reset role;

select * from finish();
rollback;
