-- KaryaDrishti | 005 verification, contact, feedback, notifications and audit
begin;
create type public.verification_submission_status as enum ('submitted','accepted','rejected_for_rework');
create table public.verification_submissions (
 id uuid primary key default gen_random_uuid(),
 task_id uuid not null references public.maintenance_tasks(id) on delete cascade,
 submitted_by uuid not null references public.profiles(id) on delete restrict,
 work_summary text not null,
 status public.verification_submission_status not null default 'submitted',
 submitted_at timestamptz not null default now()
);
create index verification_submissions_task_idx on public.verification_submissions(task_id,submitted_at desc);
create table public.verification_evidence (
 id uuid primary key default gen_random_uuid(),
 submission_id uuid not null references public.verification_submissions(id) on delete cascade,
 storage_path text not null unique,
 caption text,
 uploaded_at timestamptz not null default now()
);
create table public.verification_reviews (
 id uuid primary key default gen_random_uuid(),
 submission_id uuid not null references public.verification_submissions(id) on delete cascade,
 reviewed_by uuid not null references public.profiles(id) on delete restrict,
 decision public.verification_submission_status not null check(decision in ('accepted','rejected_for_rework')),
 review_note text,
 reviewed_at timestamptz not null default now(),
 check(reviewed_by is not null)
);

create table public.contact_messages (
 id uuid primary key default gen_random_uuid(),
 sender_id uuid references public.profiles(id) on delete set null,
 sender_name text not null,
 sender_email text not null,
 subject text not null,
 message text not null check(length(trim(message)) between 5 and 10000),
 status text not null default 'new' check(status in ('new','in_progress','responded','closed')),
 admin_response text,
 handled_by uuid references public.profiles(id) on delete set null,
 handled_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create trigger contact_messages_updated_at before update on public.contact_messages for each row execute function public.set_updated_at();
create table public.feedback (
 id uuid primary key default gen_random_uuid(),
 user_id uuid references public.profiles(id) on delete set null,
 rating smallint check(rating between 1 and 5),
 subject text,
 message text not null check(length(trim(message)) between 2 and 5000),
 created_at timestamptz not null default now(),
 delete_after timestamptz not null
);
create or replace function public.set_feedback_delete_after() returns trigger
language plpgsql set search_path='' as $$
begin
 new.delete_after := new.created_at + interval '30 days';
 return new;
end; $$;
create trigger feedback_delete_after
before insert or update of created_at on public.feedback
for each row execute function public.set_feedback_delete_after();
create index feedback_expiry_idx on public.feedback(delete_after);
create table public.feedback_responses (
 id uuid primary key default gen_random_uuid(),
 feedback_id uuid not null references public.feedback(id) on delete cascade,
 responder_id uuid references public.profiles(id) on delete set null,
 response text not null,
 created_at timestamptz not null default now()
);
create table public.notifications (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles(id) on delete cascade,
 title text not null,
 body text not null,
 notification_type text not null,
 related_entity_type text,
 related_entity_id uuid,
 action_url text,
 is_read boolean not null default false,
 read_at timestamptz,
 created_at timestamptz not null default now(),
 delete_after timestamptz,
 check((is_read=false and read_at is null) or (is_read=true and read_at is not null))
);
create or replace function public.set_notification_delete_after() returns trigger
language plpgsql set search_path='' as $$
begin
 if new.read_at is null then
   new.delete_after := null;
 else
   new.delete_after := new.read_at + interval '24 hours';
 end if;
 return new;
end; $$;
create trigger notification_delete_after
before insert or update of read_at on public.notifications
for each row execute function public.set_notification_delete_after();
create index notifications_user_unread_idx on public.notifications(user_id,created_at desc) where read_at is null;
create index notifications_expiry_idx on public.notifications(delete_after) where delete_after is not null;
create table public.activity_logs (
 id uuid primary key default gen_random_uuid(),
 actor_id uuid references public.profiles(id) on delete set null,
 action text not null,
 entity_type text,
 entity_id uuid,
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index activity_logs_created_idx on public.activity_logs(created_at desc);

alter table public.verification_submissions enable row level security;
alter table public.verification_evidence enable row level security;
alter table public.verification_reviews enable row level security;
alter table public.contact_messages enable row level security;
alter table public.feedback enable row level security;
alter table public.feedback_responses enable row level security;
alter table public.notifications enable row level security;
alter table public.activity_logs enable row level security;
create policy verification_read_admin_or_assigned on public.verification_submissions for select to authenticated using(public.is_admin() or submitted_by=(select auth.uid()) or exists(select 1 from public.task_assignments ta where ta.task_id=verification_submissions.task_id and ta.staff_id=(select auth.uid())));
create policy verification_staff_submit on public.verification_submissions for insert to authenticated with check(submitted_by=(select auth.uid()) and public.is_staff() and exists(select 1 from public.task_assignments ta where ta.task_id=verification_submissions.task_id and ta.staff_id=(select auth.uid()) and ta.status='active'));
create policy verification_admin_update on public.verification_submissions for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy evidence_read_related on public.verification_evidence for select to authenticated using(public.is_admin() or exists(select 1 from public.verification_submissions vs where vs.id=submission_id and (vs.submitted_by=(select auth.uid()) or exists(select 1 from public.task_assignments ta where ta.task_id=vs.task_id and ta.staff_id=(select auth.uid())))));
create policy evidence_staff_insert on public.verification_evidence for insert to authenticated with check(exists(select 1 from public.verification_submissions vs where vs.id=submission_id and vs.submitted_by=(select auth.uid())));
create policy evidence_admin_all on public.verification_evidence for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy reviews_admin_only on public.verification_reviews for all to authenticated using(public.is_admin()) with check(public.is_admin() and reviewed_by=(select auth.uid()));
create policy contact_admin_read_update on public.contact_messages for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy feedback_submit_self on public.feedback for insert to authenticated with check(user_id=(select auth.uid()));
create policy feedback_read_self_admin on public.feedback for select to authenticated using(user_id=(select auth.uid()) or public.is_admin());
create policy feedback_admin_delete on public.feedback for delete to authenticated using(public.is_admin());
create policy feedback_responses_read_related on public.feedback_responses for select to authenticated using(public.is_admin() or exists(select 1 from public.feedback f where f.id=feedback_id and f.user_id=(select auth.uid())));
create policy feedback_responses_admin_all on public.feedback_responses for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy notifications_read_own on public.notifications for select to authenticated using(user_id=(select auth.uid()));
-- Clients cannot directly update notification timestamps; the read RPCs below set server time.
create policy notifications_admin_insert on public.notifications for insert to authenticated with check(public.is_admin());
create policy notifications_admin_read on public.notifications for select to authenticated using(user_id=(select auth.uid()) or public.is_admin());
revoke update on public.notifications from authenticated;
create policy activity_logs_admin_read on public.activity_logs for select to authenticated using(public.is_admin());
create policy activity_logs_insert_self_or_admin on public.activity_logs for insert to authenticated with check(actor_id=(select auth.uid()) or public.is_admin());

-- Authenticated users may mark their own notifications read; clients must set read_at at action time.
create or replace function public.mark_notification_read(p_notification_id uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 update public.notifications set is_read=true,read_at=now()
 where id=p_notification_id and user_id=(select auth.uid()) and read_at is null;
end; $$;
create or replace function public.mark_all_notifications_read() returns integer
language plpgsql security definer set search_path='' as $$
declare affected integer;
begin
 update public.notifications set is_read=true,read_at=now()
 where user_id=(select auth.uid()) and read_at is null;
 get diagnostics affected = row_count;
 return affected;
end; $$;
revoke all on function public.mark_notification_read(uuid),public.mark_all_notifications_read() from public,anon;
grant execute on function public.mark_notification_read(uuid),public.mark_all_notifications_read() to authenticated;

-- A staff member can never review their own submitted work; Admin-only RLS enforces reviewer role.
commit;
