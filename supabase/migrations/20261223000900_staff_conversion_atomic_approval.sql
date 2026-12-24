-- KaryaDrishti: atomically approve Citizen-to-Staff conversions and audit status changes.
-- This migration is additive. It does not modify existing application or profile rows.
begin;

create or replace function public.log_staff_application_status_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.staff_application_events(application_id, old_status, new_status, actor_id, note)
    values (new.id, null, new.status, coalesce(auth.uid(), new.reviewed_by), 'Application submitted');
    return new;
  end if;

  if new.status is distinct from old.status then
    insert into public.staff_application_events(application_id, old_status, new_status, actor_id, note)
    values (new.id, old.status, new.status, coalesce(auth.uid(), new.reviewed_by), new.review_note);
  end if;
  return new;
end;
$$;

revoke all on function public.log_staff_application_status_event() from public, anon, authenticated;

drop trigger if exists staff_application_status_event_log on public.staff_applications;
create trigger staff_application_status_event_log
  after insert or update of status on public.staff_applications
  for each row execute function public.log_staff_application_status_event();

create or replace function public.approve_citizen_staff_application(
  p_application_id uuid,
  p_admin_id uuid,
  p_review_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_app public.staff_applications%rowtype;
  v_admin public.profiles%rowtype;
  v_citizen public.profiles%rowtype;
begin
  -- This RPC is only intended for the trusted Edge Function using the service role.
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Service role required';
  end if;

  select * into v_admin
  from public.profiles
  where id = p_admin_id and role = 'admin' and account_status = 'active';
  if not found then
    return jsonb_build_object('ok', false, 'conflict', true, 'message', 'Active administrator account not found.');
  end if;

  select * into v_app
  from public.staff_applications
  where id = p_application_id
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'conflict', true, 'message', 'Staff application not found.');
  end if;
  if v_app.application_source <> 'citizen_conversion' or v_app.status <> 'pending' or v_app.user_id is null then
    return jsonb_build_object('ok', false, 'conflict', true, 'message', 'This application is no longer an eligible pending Citizen conversion.');
  end if;

  select * into v_citizen
  from public.profiles
  where id = v_app.user_id
  for update;
  if not found or v_citizen.role <> 'citizen' or v_citizen.account_status <> 'active' then
    return jsonb_build_object('ok', false, 'conflict', true, 'message', 'The applicant is no longer an active Citizen.');
  end if;

  update public.profiles
  set role = 'staff',
      staff_skills = coalesce(v_app.skills, '{}'::text[]),
      full_name = v_app.applicant_full_name,
      phone = coalesce(nullif(v_app.applicant_phone, ''), phone),
      updated_at = now()
  where id = v_app.user_id;

  update public.staff_applications
  set status = 'approved',
      review_note = nullif(left(coalesce(p_review_note, ''), 1000), ''),
      reviewed_by = p_admin_id,
      reviewed_at = now(),
      provisioning_error = null,
      updated_at = now()
  where id = v_app.id and status = 'pending';

  return jsonb_build_object('ok', true, 'application_id', v_app.id, 'user_id', v_app.user_id, 'status', 'approved');
end;
$$;

revoke all on function public.approve_citizen_staff_application(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.approve_citizen_staff_application(uuid, uuid, text) to service_role;

commit;
