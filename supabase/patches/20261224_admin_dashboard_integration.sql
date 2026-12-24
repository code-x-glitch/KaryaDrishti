-- KaryaDrishti Admin integration patch for the already-migrated 001-012 schema.
-- Run once in Supabase SQL Editor AFTER migrations 001-012.
-- This is additive/idempotent. It does not recreate core tables or touch auth.users.
begin;

-- 1) History is a permanent archive. Remove the old 30-day expiry triggers/columns' NOT NULL.
drop trigger if exists report_history_delete_after on public.report_history;
drop trigger if exists task_history_delete_after on public.task_history;
drop trigger if exists assignment_history_delete_after on public.assignment_history;
alter table public.report_history alter column delete_after drop not null;
alter table public.task_history alter column delete_after drop not null;
alter table public.assignment_history alter column delete_after drop not null;
update public.report_history set delete_after = null where delete_after is not null;
update public.task_history set delete_after = null where delete_after is not null;
update public.assignment_history set delete_after = null where delete_after is not null;

create or replace function public.run_retention_cleanup()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare f integer := 0; n integer := 0;
begin
  -- Feedback expiry is measured from the feedback's own submission timestamp.
  delete from public.feedback where delete_after <= now();
  get diagnostics f = row_count;
  -- History is never automatically deleted.
  -- Unread notifications have delete_after NULL; read notifications expire 24h after read_at.
  delete from public.notifications where delete_after is not null and delete_after <= now();
  get diagnostics n = row_count;
  return jsonb_build_object(
    'feedback_deleted', f,
    'report_history_deleted', 0,
    'task_history_deleted', 0,
    'assignment_history_deleted', 0,
    'notifications_deleted', n,
    'executed_at', now()
  );
end;
$$;
revoke all on function public.run_retention_cleanup() from public, anon, authenticated;
grant execute on function public.run_retention_cleanup() to service_role;

-- 2) Add the moderation fields required by the Admin Feedback screen.
alter table public.feedback
  add column if not exists category text not null default 'General',
  add column if not exists priority text not null default 'medium',
  add column if not exists status text not null default 'new',
  add column if not exists updated_at timestamptz not null default now();

alter table public.feedback drop constraint if exists feedback_priority_check;
alter table public.feedback add constraint feedback_priority_check
  check (priority in ('low','medium','high','critical'));
alter table public.feedback drop constraint if exists feedback_status_check;
alter table public.feedback add constraint feedback_status_check
  check (status in ('new','under_review','resolved','rejected'));
create index if not exists feedback_admin_queue_idx
  on public.feedback(status, priority, created_at desc);

-- 3) Add presentation/dispatch metadata required by Admin Notifications.
alter table public.notifications
  add column if not exists category text not null default 'system',
  add column if not exists priority text not null default 'medium',
  add column if not exists actor_id uuid references public.profiles(id) on delete set null;
alter table public.notifications drop constraint if exists notifications_priority_check;
alter table public.notifications add constraint notifications_priority_check
  check (priority in ('low','medium','high','critical'));
create index if not exists notifications_admin_created_idx
  on public.notifications(created_at desc);

-- 4) Admin moderation policies. Existing owner-facing policies remain in place.
drop policy if exists feedback_admin_update on public.feedback;
create policy feedback_admin_update on public.feedback
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists feedback_admin_insert_response on public.feedback_responses;
create policy feedback_admin_insert_response on public.feedback_responses
  for insert to authenticated
  with check (public.is_admin() and responder_id = (select auth.uid()));

-- Admin can inspect the notification inbox belonging to the signed-in admin and
-- create notifications for recipients. No broad read access to every user's inbox.
-- Existing notifications_admin_read policy is retained (owner OR admin).

-- 5) Ensure every relevant existing Admin table remains RLS-protected.
alter table public.infrastructure_categories enable row level security;
alter table public.assets enable row level security;
alter table public.asset_media enable row level security;
alter table public.asset_condition_history enable row level security;
alter table public.asset_status_history enable row level security;
alter table public.asset_deletion_history enable row level security;
alter table public.maintenance_schedules enable row level security;
alter table public.maintenance_tasks enable row level security;
alter table public.task_history enable row level security;
alter table public.assignment_history enable row level security;
alter table public.report_history enable row level security;
alter table public.feedback enable row level security;
alter table public.feedback_responses enable row level security;
alter table public.notifications enable row level security;
alter table public.activity_logs enable row level security;

-- 6) Keep the API grants narrow to authenticated users; RLS remains the authorization boundary.
grant select, insert, update, delete on
  public.infrastructure_categories, public.assets, public.asset_media,
  public.asset_condition_history, public.asset_status_history, public.asset_deletion_history,
  public.maintenance_schedules, public.maintenance_tasks,
  public.task_history, public.assignment_history, public.report_history,
  public.feedback, public.feedback_responses, public.notifications, public.activity_logs
  to authenticated;

commit;
