-- KaryaDrishti: atomically create a maintenance task from a citizen report and assign it.
begin;
create or replace function public.admin_create_task_from_report(
  p_report_id uuid,
  p_staff_id uuid,
  p_priority public.maintenance_priority default 'medium',
  p_due_at timestamptz default null,
  p_admin_notes text default null
)
returns table(task_id uuid, task_number bigint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_report public.reports%rowtype;
  v_task_id uuid;
  v_task_number bigint;
  v_admin_id uuid := (select auth.uid());
begin
  if v_admin_id is null or not public.is_admin() then
    raise exception 'Only an active administrator can create and assign maintenance tasks.' using errcode = '42501';
  end if;
  if p_staff_id is null then
    raise exception 'Select an active maintenance staff member.' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.profiles p
    where p.id = p_staff_id and p.role = 'staff' and p.account_status = 'active'
  ) then
    raise exception 'The selected maintenance staff account is not active.' using errcode = '22023';
  end if;

  select * into v_report from public.reports where id = p_report_id for update;
  if not found then raise exception 'The citizen report was not found.' using errcode = 'P0002'; end if;
  if v_report.status in ('resolved','rejected','closed') then
    raise exception 'A closed report cannot be assigned to maintenance staff.' using errcode = '22023';
  end if;
  if exists (select 1 from public.maintenance_tasks mt where mt.report_id = p_report_id and mt.archived_at is null) then
    raise exception 'A maintenance task is already linked to this report.' using errcode = '23505';
  end if;

  insert into public.maintenance_tasks(
    title, description, category_id, report_id, priority, status, due_at, admin_notes, created_by
  ) values (
    'Repair: ' || v_report.title,
    coalesce(nullif(trim(p_admin_notes), ''), v_report.description),
    v_report.category_id, v_report.id, coalesce(p_priority, 'medium'), 'assigned',
    p_due_at, nullif(trim(p_admin_notes), ''), v_admin_id
  ) returning id, maintenance_tasks.task_number into v_task_id, v_task_number;

  insert into public.task_assignments(task_id, staff_id, assigned_by, status)
  values (v_task_id, p_staff_id, v_admin_id, 'active');

  update public.reports set status = 'assigned', updated_at = now()
  where id = p_report_id;

  insert into public.report_status_history(report_id, old_status, new_status, note, changed_by)
  values (p_report_id, v_report.status, 'assigned', 'Maintenance task #' || v_task_number || ' assigned to maintenance staff.', v_admin_id);

  insert into public.task_activity(task_id, actor_id, activity_type, details)
  values (v_task_id, v_admin_id, 'task_created_and_assigned', jsonb_build_object(
    'report_id', p_report_id, 'report_number', v_report.report_number,
    'staff_id', p_staff_id, 'priority', coalesce(p_priority, 'medium')
  ));

  return query select v_task_id, v_task_number;
end;
$$;
revoke all on function public.admin_create_task_from_report(uuid, uuid, public.maintenance_priority, timestamptz, text) from public, anon;
grant execute on function public.admin_create_task_from_report(uuid, uuid, public.maintenance_priority, timestamptz, text) to authenticated;
commit;
