-- Development-only placeholder seed data. FAKE DATA ONLY.
-- OQ-07: Service hours default to enabled: false in Asia/Kolkata.
-- Do NOT display reply times until configured by real staff.

insert into public.settings (key, value)
values
  (
    'service_hours',
    jsonb_build_object(
      'enabled', false,
      'timezone', 'Asia/Kolkata',
      'days', jsonb_build_array(),
      'open', null,
      'close', null,
      'holidays', jsonb_build_array(),
      'note', '[PLACEHOLDER] Not configured yet'
    )
  ),
  (
    'reply_targets_minutes',
    jsonb_build_object(
      'enabled', false,
      'urgent', null,
      'high', null,
      'routine', null,
      'note', '[PLACEHOLDER] Not configured yet'
    )
  ),
  (
    'escalation_minutes',
    jsonb_build_object(
      'urgent_minutes', 15,
      'note', '[PLACEHOLDER] Proposed SRS target for dev testing'
    )
  )
on conflict (key) do nothing;
