-- Staff dashboard workflow: secure offer response, task start and verification submission.
begin;

create or replace function public.staff_respond_to_assignment_offer(
  p_offer_id uuid,
  p_decision text,
  p_note text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_offer public.assignment_offers%rowtype; v_round public.assignment_rounds%rowtype; v_task public.maintenance_tasks%rowtype; v_assignment_id uuid;
begin
  if p_decision not in ('accepted','declined') then raise exception 'Invalid offer decision'; end if;
  select * into v_offer from public.assignment_offers where id=p_offer_id and staff_id=(select auth.uid()) for update;
  if not found or v_offer.status <> 'offered' then raise exception 'This offer is no longer available'; end if;
  select * into v_round from public.assignment_rounds where id=v_offer.round_id for update;
  if not found or v_round.closed_at is not null or v_round.offer_deadline <= now() then raise exception 'This offer has expired'; end if;
  select * into v_task from public.maintenance_tasks where id=v_round.task_id for update;
  if not found or v_task.status not in ('open','offered') then raise exception 'This task is no longer available'; end if;
  update public.assignment_offers set status=p_decision::public.assignment_offer_status, responded_at=now(), response_note=nullif(trim(coalesce(p_note,'')),'') where id=p_offer_id;
  if p_decision='accepted' then
    insert into public.task_assignments(task_id,staff_id,assignment_round_id,status,assigned_by)
    values(v_task.id,(select auth.uid()),v_round.id,'active',v_round.opened_by)
    returning id into v_assignment_id;
    update public.assignment_offers set status='withdrawn' where round_id=v_round.id and id<>p_offer_id and status='offered';
    update public.assignment_rounds set closed_at=now() where id=v_round.id;
    update public.maintenance_tasks set status='assigned' where id=v_task.id;
    insert into public.task_activity(task_id,actor_id,activity_type,details)
    values(v_task.id,(select auth.uid()),'assignment_accepted',jsonb_build_object('assignment_id',v_assignment_id,'round_id',v_round.id));
    insert into public.notifications(user_id,title,body,notification_type,related_entity_type,related_entity_id,action_url)
    values((select auth.uid()),'Task offer accepted','You accepted maintenance task #'||v_task.task_number||'.','task_assignment','maintenance_task',v_task.id,'/staff/tasks');
    return v_assignment_id;
  end if;
  insert into public.task_activity(task_id,actor_id,activity_type,details)
  values(v_task.id,(select auth.uid()),'assignment_declined',jsonb_build_object('offer_id',p_offer_id,'note',p_note));
  return null;
end; $$;

create or replace function public.staff_start_maintenance_task(p_task_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_task public.maintenance_tasks%rowtype;
begin
  if not exists(select 1 from public.task_assignments ta where ta.task_id=p_task_id and ta.staff_id=(select auth.uid()) and ta.status='active') then
    raise exception 'You do not have an active assignment for this task';
  end if;
  select * into v_task from public.maintenance_tasks where id=p_task_id for update;
  if not found then raise exception 'Task not found'; end if;
  if v_task.status not in ('assigned','rework_required') then raise exception 'This task cannot be started from its current status'; end if;
  update public.maintenance_tasks set status='in_progress', started_at=coalesce(started_at,now()) where id=p_task_id;
  insert into public.task_activity(task_id,actor_id,activity_type,details)
  values(p_task_id,(select auth.uid()),'work_started',jsonb_build_object('previous_status',v_task.status));
  return true;
end; $$;

create or replace function public.staff_create_verification_submission(p_task_id uuid,p_work_summary text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_task public.maintenance_tasks%rowtype; v_submission_id uuid;
begin
  if length(trim(coalesce(p_work_summary,''))) < 10 then raise exception 'Work summary must contain at least 10 characters'; end if;
  if not exists(select 1 from public.task_assignments ta where ta.task_id=p_task_id and ta.staff_id=(select auth.uid()) and ta.status='active') then
    raise exception 'You do not have an active assignment for this task';
  end if;
  select * into v_task from public.maintenance_tasks where id=p_task_id for update;
  if not found then raise exception 'Task not found'; end if;
  if v_task.status not in ('in_progress','rework_required','assigned') then raise exception 'This task cannot be submitted from its current status'; end if;
  insert into public.verification_submissions(task_id,submitted_by,work_summary)
  values(p_task_id,(select auth.uid()),trim(p_work_summary)) returning id into v_submission_id;
  update public.maintenance_tasks set status='awaiting_verification' where id=p_task_id;
  insert into public.task_activity(task_id,actor_id,activity_type,details)
  values(p_task_id,(select auth.uid()),'submitted_for_verification',jsonb_build_object('submission_id',v_submission_id));
  insert into public.notifications(user_id,title,body,notification_type,related_entity_type,related_entity_id,action_url)
  select p.id,'Work submitted for verification','Maintenance task #'||v_task.task_number||' has been submitted for review.','verification_submission','maintenance_task',v_task.id,'/admin/maintenance'
  from public.profiles p where p.role='admin' and p.account_status='active';
  return v_submission_id;
end; $$;

create or replace function public.notify_staff_task_assignment() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_number bigint; v_title text;
begin
  if new.status='active' then
    select task_number,title into v_number,v_title from public.maintenance_tasks where id=new.task_id;
    insert into public.notifications(user_id,title,body,notification_type,related_entity_type,related_entity_id,action_url)
    values(new.staff_id,'New maintenance task assigned','Task #'||v_number||' · '||v_title,'task_assignment','maintenance_task',new.task_id,'/staff/tasks');
  end if;
  return new;
end; $$;
drop trigger if exists task_assignment_staff_notification on public.task_assignments;
create trigger task_assignment_staff_notification after insert on public.task_assignments
for each row execute function public.notify_staff_task_assignment();

revoke all on function public.staff_respond_to_assignment_offer(uuid,text,text) from public,anon;
revoke all on function public.staff_start_maintenance_task(uuid) from public,anon;
revoke all on function public.staff_create_verification_submission(uuid,text) from public,anon;
grant execute on function public.staff_respond_to_assignment_offer(uuid,text,text) to authenticated;
grant execute on function public.staff_start_maintenance_task(uuid) to authenticated;
grant execute on function public.staff_create_verification_submission(uuid,text) to authenticated;

commit;
