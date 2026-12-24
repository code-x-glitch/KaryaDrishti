-- KaryaDrishti | 007 hardening: assignment-scoped access, explicit archiving and recurrence generation
-- This migration assumes 001-006 have been applied in order.
begin;

-- Staff access to a report is based on an active assignment to a maintenance task
-- linked to that report. Being staff, by itself, grants no access to citizen reports.
create or replace function public.staff_has_report_access(p_report_id uuid)
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.profiles p
    join public.task_assignments ta on ta.staff_id = p.id and ta.status = 'active'
    join public.maintenance_tasks mt on mt.id = ta.task_id
    where p.id = (select auth.uid())
      and p.role = 'staff'
      and p.account_status = 'active'
      and mt.report_id = p_report_id
  );
$$;
revoke all on function public.staff_has_report_access(uuid) from public, anon;
grant execute on function public.staff_has_report_access(uuid) to authenticated;

-- Replace the broad staff predicates from the initial draft.
drop policy if exists reports_read_owner_admin on public.reports;
create policy reports_read_owner_admin_assigned_staff
on public.reports for select to authenticated
using (
  citizen_id = (select auth.uid())
  or public.is_admin()
  or public.staff_has_report_access(id)
);

drop policy if exists report_media_read_related on public.report_media;
create policy report_media_read_owner_admin_assigned_staff
on public.report_media for select to authenticated
using (
  exists (
    select 1 from public.reports r
    where r.id = report_media.report_id
      and (r.citizen_id = (select auth.uid()) or public.is_admin() or public.staff_has_report_access(r.id))
  )
);

drop policy if exists report_comments_read_related on public.report_comments;
create policy report_comments_read_owner_admin_assigned_staff
on public.report_comments for select to authenticated
using (
  exists (
    select 1 from public.reports r
    where r.id = report_comments.report_id
      and (r.citizen_id = (select auth.uid()) or public.is_admin() or public.staff_has_report_access(r.id))
  )
  and (not is_internal or public.is_admin() or public.staff_has_report_access(report_id))
);

drop policy if exists report_comments_insert_related on public.report_comments;
create policy report_comments_insert_owner_admin_assigned_staff
on public.report_comments for insert to authenticated
with check (
  author_id = (select auth.uid())
  and public.is_active_user()
  and exists (
    select 1 from public.reports r
    where r.id = report_comments.report_id
      and (r.citizen_id = (select auth.uid()) or public.is_admin() or public.staff_has_report_access(r.id))
  )
  and (not is_internal or public.is_admin() or public.staff_has_report_access(report_id))
);

drop policy if exists report_status_history_read_related on public.report_status_history;
create policy report_status_history_read_owner_admin_assigned_staff
on public.report_status_history for select to authenticated
using (
  public.is_admin()
  or exists (select 1 from public.reports r where r.id = report_status_history.report_id and r.citizen_id = (select auth.uid()))
  or public.staff_has_report_access(report_id)
);

drop policy if exists report_asset_links_related_read on public.report_asset_links;
create policy report_asset_links_read_owner_admin_assigned_staff
on public.report_asset_links for select to authenticated
using (
  public.is_admin()
  or exists (select 1 from public.reports r where r.id = report_asset_links.report_id and r.citizen_id = (select auth.uid()))
  or public.staff_has_report_access(report_id)
);

-- Fix ambiguous correlation in the initial task-history policy and scope it to actual assignments.
drop policy if exists task_history_admin_or_staff_read on public.task_history;
create policy task_history_admin_or_assigned_staff_read
on public.task_history for select to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.assignment_history ah
    where ah.task_id = task_history.task_id and ah.staff_id = (select auth.uid())
  )
);

-- Replace broad Storage policies. Storage objects remain private and are authorized
-- through their corresponding database rows.
drop policy if exists report_media_storage_read on storage.objects;
create policy report_media_storage_read on storage.objects for select to authenticated
using (
  bucket_id = 'report-media'
  and exists (
    select 1 from public.report_media rm
    join public.reports r on r.id = rm.report_id
    where rm.storage_path = name
      and (r.citizen_id = (select auth.uid()) or public.is_admin() or public.staff_has_report_access(r.id))
  )
);

drop policy if exists report_media_storage_insert on storage.objects;
create policy report_media_storage_insert on storage.objects for insert to authenticated
with check (
  bucket_id = 'report-media'
  and exists (
    select 1 from public.reports r
    where r.id::text = split_part(name, '/', 1)
      and (r.citizen_id = (select auth.uid()) or public.is_admin() or public.staff_has_report_access(r.id))
  )
);

drop policy if exists evidence_storage_read on storage.objects;
create policy evidence_storage_read on storage.objects for select to authenticated
using (
  bucket_id = 'maintenance-evidence'
  and exists (
    select 1 from public.verification_evidence ve
    join public.verification_submissions vs on vs.id = ve.submission_id
    where ve.storage_path = name
      and (public.is_admin() or vs.submitted_by = (select auth.uid())
        or exists (select 1 from public.task_assignments ta where ta.task_id = vs.task_id and ta.staff_id = (select auth.uid())))
  )
);

-- Admin-controlled archive operations. Archiving snapshots the record and then removes
-- it from the active table; history rows expire 30 days after archived_at via migration 006.
create or replace function public.archive_report(p_report_id uuid)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare r public.reports%rowtype; cat text;
begin
  if coalesce(auth.role(), '') <> 'service_role' and not public.is_admin() then
    raise exception 'Administrator permission required';
  end if;
  select * into r from public.reports where id = p_report_id for update;
  if not found then return false; end if;
  if r.status not in ('resolved','rejected','closed') then
    raise exception 'Only terminal reports can be archived';
  end if;
  select name into cat from public.infrastructure_categories where id = r.category_id;
  insert into public.report_history(report_id,report_number,citizen_id,title,category_name,final_status,summary,archived_by)
  values (r.id,r.report_number,r.citizen_id,r.title,cat,r.status,
    jsonb_build_object('description',r.description,'location_label',r.location_label,'address',r.address,
      'latitude',r.latitude,'longitude',r.longitude,'visibility',r.visibility,'created_at',r.created_at,
      'resolved_at',r.resolved_at,'admin_notes',r.admin_notes),
    case when coalesce(auth.role(),'') = 'service_role' then null else auth.uid() end);
  delete from public.reports where id = p_report_id;
  return true;
end; $$;

create or replace function public.archive_maintenance_task(p_task_id uuid)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare t public.maintenance_tasks%rowtype;
begin
  if coalesce(auth.role(), '') <> 'service_role' and not public.is_admin() then
    raise exception 'Administrator permission required';
  end if;
  select * into t from public.maintenance_tasks where id = p_task_id for update;
  if not found then return false; end if;
  if t.status not in ('completed','cancelled') then
    raise exception 'Only completed or cancelled tasks can be archived';
  end if;
  insert into public.task_history(task_id,task_number,title,asset_id,report_id,final_status,summary,archived_by)
  values (t.id,t.task_number,t.title,t.asset_id,t.report_id,t.status,
    jsonb_build_object('description',t.description,'category_id',t.category_id,'priority',t.priority,
      'scheduled_at',t.scheduled_at,'due_at',t.due_at,'started_at',t.started_at,
      'completed_at',t.completed_at,'admin_notes',t.admin_notes,'created_at',t.created_at),
    case when coalesce(auth.role(),'') = 'service_role' then null else auth.uid() end);
  insert into public.assignment_history(task_id,staff_id,assignment_status,summary)
  select task_id,staff_id,status,jsonb_build_object('assigned_at',assigned_at,'ended_at',ended_at,'assigned_by',assigned_by)
  from public.task_assignments where task_id = p_task_id;
  delete from public.maintenance_tasks where id = p_task_id;
  return true;
end; $$;

revoke all on function public.archive_report(uuid), public.archive_maintenance_task(uuid) from public, anon, authenticated;
grant execute on function public.archive_report(uuid), public.archive_maintenance_task(uuid) to authenticated, service_role;

-- Recurrence contract: recurrence_rule must be DAILY, WEEKLY, or MONTHLY.
-- Run this function from a trusted scheduled Edge Function / Supabase Cron job.
create or replace function public.generate_due_maintenance_occurrences(p_limit integer default 100)
returns integer
language plpgsql security definer set search_path = '' as $$
declare s public.maintenance_schedules%rowtype; v_next timestamptz; v_count integer := 0; v_date date;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Service role required';
  end if;
  for s in
    select * from public.maintenance_schedules
    where is_active = true
      and (ends_on is null or ends_on >= current_date)
      and coalesce(next_run_at, starts_on::timestamptz) <= now()
    order by coalesce(next_run_at, starts_on::timestamptz)
    limit least(greatest(coalesce(p_limit,100),1),500)
    for update skip locked
  loop
    v_next := coalesce(s.next_run_at, s.starts_on::timestamptz);
    while v_next <= now() and (s.ends_on is null or v_next::date <= s.ends_on) loop
      v_date := v_next::date;
      insert into public.maintenance_tasks(title,description,category_id,asset_id,schedule_id,occurrence_date,priority,status,scheduled_at,created_by)
      values(s.title,s.description,s.category_id,s.asset_id,s.id,v_date,'medium','open',v_next,s.created_by)
      on conflict (schedule_id,occurrence_date) where schedule_id is not null and occurrence_date is not null do nothing;
      if upper(trim(s.recurrence_rule)) = 'DAILY' then
        v_next := v_next + interval '1 day';
      elsif upper(trim(s.recurrence_rule)) = 'WEEKLY' then
        v_next := v_next + interval '1 week';
      elsif upper(trim(s.recurrence_rule)) = 'MONTHLY' then
        v_next := v_next + interval '1 month';
      else
        raise exception 'Unsupported recurrence_rule %. Use DAILY, WEEKLY, or MONTHLY.', s.recurrence_rule;
      end if;
      v_count := v_count + 1;
    end loop;
    update public.maintenance_schedules
      set next_run_at = case when s.ends_on is not null and v_next::date > s.ends_on then null else v_next end,
          is_active = case when s.ends_on is not null and v_next::date > s.ends_on then false else is_active end
      where id = s.id;
  end loop;
  return v_count;
end; $$;
revoke all on function public.generate_due_maintenance_occurrences(integer) from public, anon, authenticated;
grant execute on function public.generate_due_maintenance_occurrences(integer) to service_role;

commit;
