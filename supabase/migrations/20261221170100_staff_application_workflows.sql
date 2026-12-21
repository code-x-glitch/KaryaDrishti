-- ============================================
-- KaryaDrishti
-- Migration 004: Staff application workflows (additive, forward-only)
--
-- Purpose:
-- - Support two maintenance-staff application paths:
--   1) direct_registration: applicant submits without an active app account.
--   2) citizen_conversion: existing authenticated citizen applies from Settings.
-- - Preserve existing citizen/staff/admin profiles and existing application history.
-- - Keep review/approval server-controlled.
--
-- IMPORTANT:
-- - Do not run automatically against Production without owner approval.
-- - This migration is additive and does not drop existing tables/data.
-- - ALTER TYPE ADD VALUE is executed outside a transaction (Postgres requirement for enum safety).
-- ============================================

-- Status enum values are added in the preceding timestamped migration.

-- 2) Application source enum.
do $$
begin
  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'staff_application_source'
  ) then
    create type public.staff_application_source as enum ('direct_registration', 'citizen_conversion');
  end if;
end $$;

-- 3) Extend staff_applications for both workflows.
alter table public.staff_applications
  alter column user_id drop not null;

alter table public.staff_applications
  add column if not exists application_source public.staff_application_source,
  add column if not exists applicant_full_name text,
  add column if not exists applicant_email text,
  add column if not exists applicant_phone text,
  add column if not exists applicant_address text,
  add column if not exists preferred_categories text[] not null default '{}',
  add column if not exists submitted_from_profile_id uuid references public.profiles(id) on delete restrict,
  add column if not exists provisioned_auth_user_id uuid references auth.users(id) on delete restrict,
  add column if not exists provisioning_error text,
  add column if not exists status_token_hash text,
  add column if not exists status_token_expires_at timestamptz,
  add column if not exists last_status_change_at timestamptz not null default now();

-- Backfill existing rows as citizen conversions (safe default for existing data).
update public.staff_applications sa
set
  application_source = coalesce(sa.application_source, 'citizen_conversion'),
  submitted_from_profile_id = coalesce(sa.submitted_from_profile_id, sa.user_id),
  applicant_full_name = coalesce(nullif(trim(sa.applicant_full_name), ''), nullif(trim(p.full_name), ''), 'Applicant'),
  applicant_email = lower(coalesce(nullif(trim(sa.applicant_email), ''), nullif(trim(u.email), ''))),
  applicant_phone = coalesce(nullif(trim(sa.applicant_phone), ''), nullif(trim(p.phone), ''))
from public.profiles p
left join auth.users u on u.id = p.id
where p.id = sa.user_id
  and (
    sa.application_source is null
    or sa.submitted_from_profile_id is null
    or sa.applicant_full_name is null
    or sa.applicant_email is null
  );

update public.staff_applications
set
  application_source = coalesce(application_source, 'citizen_conversion'),
  applicant_full_name = coalesce(nullif(trim(applicant_full_name), ''), 'Applicant')
where application_source is null or applicant_full_name is null;

update public.staff_applications
set applicant_email = lower(trim(applicant_email))
where applicant_email is not null;

-- 4) Constraints / indexes.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'staff_applications_source_check') then
    alter table public.staff_applications
      add constraint staff_applications_source_check check (
        (application_source = 'citizen_conversion' and user_id is not null)
        or (application_source = 'direct_registration')
      );
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'staff_applications_direct_email_check') then
    alter table public.staff_applications
      add constraint staff_applications_direct_email_check check (
        application_source <> 'direct_registration'
        or (applicant_email is not null and length(trim(applicant_email)) > 3)
      );
  end if;
end $$;

drop index if exists public.one_pending_staff_application_per_user;

create unique index if not exists one_pending_staff_application_per_citizen
on public.staff_applications(user_id)
where status in ('pending', 'approved_pending_account_creation') and application_source = 'citizen_conversion';

create unique index if not exists one_pending_staff_application_per_direct_email
on public.staff_applications(lower(applicant_email))
where status in ('pending', 'approved_pending_account_creation', 'account_creation_failed') and application_source = 'direct_registration';

create index if not exists staff_applications_email_idx
on public.staff_applications(lower(applicant_email));

create index if not exists staff_applications_source_status_idx
on public.staff_applications(application_source, status, created_at desc);

-- 5) Timestamp/status helper trigger.
create or replace function public.set_staff_application_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  if tg_op = 'INSERT' then
    new.last_status_change_at = coalesce(new.last_status_change_at, now());
  elsif new.status is distinct from old.status then
    new.last_status_change_at = now();
  end if;
  if new.applicant_email is not null then
    new.applicant_email = lower(trim(new.applicant_email));
  end if;
  return new;
end;
$$;

drop trigger if exists staff_application_updated_at on public.staff_applications;
create trigger staff_application_updated_at
before insert or update on public.staff_applications
for each row
execute function public.set_staff_application_updated_at();

-- 6) Guard profile updates: also prevent direct client changes to staff_skills.
create or replace function public.guard_profile_updates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() = old.id then
    if new.role is distinct from old.role then
      raise exception 'Users cannot change their own role';
    end if;
    if new.account_status is distinct from old.account_status then
      raise exception 'Users cannot change their own account status';
    end if;
    if new.staff_skills is distinct from old.staff_skills then
      raise exception 'Users cannot change their own staff skills';
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

-- 7) Admin helper.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
      and p.account_status = 'active'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- 8) Review guard: admins decide pending applications; service role finalizes provisioning.
create or replace function public.guard_staff_application_review()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  actor_is_admin boolean;
  actor_is_service boolean;
begin
  actor_is_admin := public.is_admin();
  actor_is_service := coalesce((select auth.role()), '') = 'service_role';

  -- Application identity and submitted content are immutable after submission.
  if new.user_id is distinct from old.user_id
     or new.application_source is distinct from old.application_source
     or new.applicant_full_name is distinct from old.applicant_full_name
     or new.applicant_email is distinct from old.applicant_email
     or new.applicant_phone is distinct from old.applicant_phone
     or new.applicant_address is distinct from old.applicant_address
     or new.skills is distinct from old.skills
     or new.experience_years is distinct from old.experience_years
     or new.qualifications is distinct from old.qualifications
     or new.preferred_categories is distinct from old.preferred_categories
     or new.message is distinct from old.message
     or new.submitted_from_profile_id is distinct from old.submitted_from_profile_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Application details cannot be changed after submission';
  end if;

  -- These fields are written only by the trusted provisioning/status services.
  if not actor_is_service and (
       new.status_token_hash is distinct from old.status_token_hash
       or new.status_token_expires_at is distinct from old.status_token_expires_at
       or new.provisioned_auth_user_id is distinct from old.provisioned_auth_user_id
       or new.provisioning_error is distinct from old.provisioning_error
     ) then
    raise exception 'Provisioning fields cannot be modified by clients';
  end if;

  if not actor_is_service and (
       new.reviewed_by is distinct from old.reviewed_by
       or new.reviewed_at is distinct from old.reviewed_at
     ) then
    raise exception 'Review audit fields cannot be modified by clients';
  end if;

  if old.status = new.status then
    -- Admins may only edit the review note while the application is pending.
    if old.status = 'pending' and actor_is_admin and not actor_is_service then
      new.review_note := nullif(trim(new.review_note), '');
      return new;
    end if;
    -- Service-role updates may persist the invite user ID/error while provisioning.
    if actor_is_service and old.status in ('approved_pending_account_creation', 'account_creation_failed') then
      return new;
    end if;
    raise exception 'This application cannot be edited in its current state';
  end if;

  if actor_is_service then
    if old.application_source = 'citizen_conversion'
       and old.status = 'pending'
       and new.status = 'approved' then
      -- The Edge Function authenticates the administrator before using service role.
      new.reviewed_by := coalesce(new.reviewed_by, old.reviewed_by);
      new.reviewed_at := coalesce(new.reviewed_at, now());
      new.review_note := nullif(trim(new.review_note), '');
      return new;
    end if;

    if old.application_source = 'direct_registration' then
      if old.status = 'pending' and new.status = 'approved_pending_account_creation' then
        new.reviewed_at := coalesce(new.reviewed_at, now());
        new.review_note := nullif(trim(new.review_note), '');
        return new;
      elsif old.status = 'approved_pending_account_creation'
            and new.status in ('approved', 'account_creation_failed') then
        if new.status = 'approved' then new.provisioning_error := null; end if;
        return new;
      elsif old.status = 'account_creation_failed'
            and new.status = 'approved_pending_account_creation' then
        -- Explicit Admin retry is initiated by the Edge Function; service role executes it.
        return new;
      end if;
    end if;
    raise exception 'Invalid service provisioning transition';
  end if;

  if actor_is_admin then
    if old.status = 'pending' and new.status = 'rejected' then
      new.reviewed_by := (select auth.uid());
      new.reviewed_at := now();
      new.review_note := nullif(trim(new.review_note), '');
      if new.review_note is null then raise exception 'A rejection reason is required'; end if;
      return new;
    elsif old.status = 'account_creation_failed' and new.status = 'rejected' then
      new.reviewed_by := (select auth.uid());
      new.reviewed_at := now();
      new.review_note := nullif(trim(new.review_note), '');
      if new.review_note is null then raise exception 'A rejection reason is required'; end if;
      return new;
    end if;
  end if;

  raise exception 'Invalid staff application status transition';
end;
$$;

drop trigger if exists validate_staff_application_review on public.staff_applications;
create trigger validate_staff_application_review
before update on public.staff_applications
for each row
execute function public.guard_staff_application_review();


-- 8b) Adjust auth signup profile creation.
-- Default behavior remains: new auth users become citizen profiles.
-- Exception: service-provisioned staff accounts created by the approved direct-registration
-- workflow include app_metadata.provisioned_by='karyadrishti_staff_approval' and role='staff'.
-- This prevents accidental citizen-profile creation for approved direct staff applicants.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta_role text;
  provisioned_by text;
  resolved_role public.app_role;
  resolved_name text;
begin
  meta_role := coalesce(new.raw_app_meta_data ->> 'role', '');
  provisioned_by := coalesce(new.raw_app_meta_data ->> 'provisioned_by', '');
  resolved_role := case
    when meta_role = 'staff' and provisioned_by = 'karyadrishti_staff_approval' then 'staff'::public.app_role
    else 'citizen'::public.app_role
  end;

  resolved_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    'New user'
  );

  insert into public.profiles (id, full_name, role)
  values (new.id, resolved_name, resolved_role)
  on conflict (id) do update
    set full_name = excluded.full_name
    where public.profiles.full_name is null or trim(public.profiles.full_name) = '' or public.profiles.full_name = 'New user';

  return new;
end;
$$;
-- 9) Promote ONLY citizen conversion approvals. Direct applications are provisioned by edge function.
create or replace function public.promote_approved_staff()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'approved'
     and old.status = 'pending'
     and new.application_source = 'citizen_conversion' then

    update public.profiles
    set
      role = 'staff',
      staff_skills = new.skills,
      full_name = coalesce(nullif(trim(new.applicant_full_name), ''), full_name),
      phone = coalesce(nullif(trim(new.applicant_phone), ''), phone),
      updated_at = now()
    where id = new.user_id
      and role = 'citizen'
      and account_status = 'active';

    if not found then
      raise exception 'Applicant must have an active citizen profile';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists promote_approved_staff_application on public.staff_applications;
create trigger promote_approved_staff_application
after update of status on public.staff_applications
for each row
when (old.status is distinct from new.status)
execute function public.promote_approved_staff();

-- 10) Application event log policies.
drop policy if exists "Users can view own application events" on public.staff_application_events;
create policy "Users can view own application events"
on public.staff_application_events
for select
to authenticated
using (
  exists (
    select 1
    from public.staff_applications a
    where a.id = application_id
      and (a.user_id = (select auth.uid()) or a.submitted_from_profile_id = (select auth.uid()))
  )
);

drop policy if exists "Admins can view all application events" on public.staff_application_events;
create policy "Admins can view all application events"
on public.staff_application_events
for select
to authenticated
using (public.is_admin());

-- 11) RLS for staff_applications.
drop policy if exists "Users can submit staff applications" on public.staff_applications;
drop policy if exists "Users can view own applications" on public.staff_applications;
drop policy if exists "Admins can view all applications" on public.staff_applications;
drop policy if exists "Admins can review applications" on public.staff_applications;
drop policy if exists "Citizens can submit conversion applications" on public.staff_applications;

create policy "Citizens can submit conversion applications"
on public.staff_applications
for insert
to authenticated
with check (
  application_source = 'citizen_conversion'
  and user_id = (select auth.uid())
  and submitted_from_profile_id = (select auth.uid())
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
  and review_note is null
  and provisioned_auth_user_id is null
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'citizen'
      and p.account_status = 'active'
  )
);

create policy "Users can view own applications"
on public.staff_applications
for select
to authenticated
using (user_id = (select auth.uid()) or submitted_from_profile_id = (select auth.uid()));

create policy "Admins can view all applications"
on public.staff_applications
for select
to authenticated
using (public.is_admin());

create policy "Admins can review applications"
on public.staff_applications
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- 12) Grants.
grant select, insert, update on public.staff_applications to authenticated;
grant select, insert, update on public.staff_applications to service_role;
grant select, insert, update on public.profiles to service_role;
grant select on public.staff_application_events to authenticated;
grant select on public.staff_application_events to service_role;
revoke insert, update, delete on public.staff_application_events from anon, authenticated;

-- 13) Allow admins to read profiles for review UI.
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
on public.profiles
for select
to authenticated
using (public.is_admin());
