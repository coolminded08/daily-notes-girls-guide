-- Migration 0013: Add replied/unreplied status, admin note, and delete support for feedback

alter table public.feedback
  add column if not exists status text not null default 'unreplied'
  check (status in ('unreplied', 'replied'));

alter table public.feedback
  add column if not exists admin_note text null
  check (admin_note is null or char_length(admin_note) <= 1000);

alter table public.feedback
  add column if not exists replied_at timestamptz null;

grant update, delete on table public.feedback to authenticated;

create policy feedback_update_admin
  on public.feedback
  for update
  to authenticated
  using (private.current_staff_role() = 'admin')
  with check (private.current_staff_role() = 'admin');

create policy feedback_delete_admin
  on public.feedback
  for delete
  to authenticated
  using (private.current_staff_role() = 'admin');
