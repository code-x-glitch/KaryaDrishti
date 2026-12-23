
-- ============================================
-- KaryaDrishti
-- Migration 003: Staff Applications & Approval
-- ============================================

-- 1. Application status
create type public.staff_application_status as enum (
  'pending',
  'approved',
  'rejected'
);

-- 2. Store approved staff skills on their profile
alter table public.profiles
add column staff_skills text[] not null default '{}';

-- 3. Staff applications
create table public.staff_applications (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references public.profiles(id) on delete restrict,

  skills text[] not null,
  experience_years integer not null default 0
    check (experience_years >= 0),

  qualifications text,
  message text,

  status public.staff_application_status
    not null default 'pending',

  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Allow a user to have only one pending application.
create unique index one_pending_staff_application_per_user
on public.staff_applications(user_id)
where status = 'pending';

create index staff_applications_status_created_idx
on public.staff_applications(status, created_at);

-- 4. Admin authorization helper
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

-- 5. Enable RLS
alter table public.staff_applications enable row level security;

-- 6. Applicants can submit their own applications.
create policy "Users can submit staff applications"
on public.staff_applications
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
  and review_note is null
);

-- 7. Applicants can view their own applications.
create policy "Users can view own applications"
on public.staff_applications
for select
to authenticated
using (
  user_id = (select auth.uid())
);

-- 8. Administrators can view all applications.
create policy "Admins can view all applications"
on public.staff_applications
for select
to authenticated
using (public.is_admin());

-- 9. Only administrators can review applications.
create policy "Admins can review applications"
on public.staff_applications
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- 10. Validate application reviews.
create or replace function public.guard_staff_application_review()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status <> 'pending' then
    raise exception 'A reviewed application cannot be changed';
  end if;

  if new.status = 'pending' then
    raise exception 'An application must be approved or rejected';
  end if;

  if new.status not in ('approved', 'rejected') then
    raise exception 'Invalid application decision';
  end if;

  if new.user_id is distinct from old.user_id
     or new.skills is distinct from old.skills
     or new.experience_years is distinct from old.experience_years
     or new.qualifications is distinct from old.qualifications
     or new.message is distinct from old.message
     or new.created_at is distinct from old.created_at then
    raise exception 'Application details cannot be changed during review';
  end if;

  if not public.is_admin() then
    raise exception 'Only administrators can review applications';
  end if;

  new.reviewed_by := (select auth.uid());
  new.reviewed_at := now();
  new.updated_at := now();

  return new;
end;
$$;

create trigger validate_staff_application_review
before update on public.staff_applications
for each row
execute function public.guard_staff_application_review();

-- 11. Retain application review history.
create table public.staff_application_events (
  id uuid primary key default gen_random_uuid(),

  application_id uuid not null
    references public.staff_applications(id) on delete restrict,

  old_status public.staff_application_status,
  new_status public.staff_application_status not null,

  actor_id uuid references public.profiles(id),
  note text,

  created_at timestamptz not null default now()
);

alter table public.staff_application_events enable row level security;

-- Applicants can read their own application history.
create policy "Users can view own application events"
on public.staff_application_events
for select
to authenticated
using (
  exists (
    select 1
    from public.staff_applications a
    where a.id = application_id
      and a.user_id = (select auth.uid())
  )
);

-- Administrators can read all application history.
create policy "Admins can view all application events"
on public.staff_application_events
for select
to authenticated
using (public.is_admin());

-- 12. Record every review decision.
create or replace function public.record_staff_application_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.staff_application_events (
    application_id,
    old_status,
    new_status,
    actor_id,
    note
  )
  values (
    new.id,
    old.status,
    new.status,
    new.reviewed_by,
    new.review_note
  );

  return new;
end;
$$;

create trigger log_staff_application_review
after update of status on public.staff_applications
for each row
when (old.status is distinct from new.status)
execute function public.record_staff_application_event();

-- 13. Promote approved applicants to maintenance staff.
create or replace function public.promote_approved_staff()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'approved'
     and old.status = 'pending' then

    update public.profiles
    set
      role = 'staff',
      staff_skills = new.skills,
      updated_at = now()
    where id = new.user_id
      and role = 'citizen'
      and account_status = 'active';

    if not found then
      raise exception
        'Applicant must have an active citizen profile';
    end if;
  end if;

  return new;
end;
$$;

create trigger promote_approved_staff_application
after update of status on public.staff_applications
for each row
when (old.status is distinct from new.status)
execute function public.promote_approved_staff();

-- 14. Updated timestamp for pending application edits.
create or replace function public.set_staff_application_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger staff_application_updated_at
before insert or update on public.staff_applications
for each row
execute function public.set_staff_application_updated_at();

-- 15. Grant only the required table permissions.
grant select, insert, update
on public.staff_applications to authenticated;

grant select
on public.staff_application_events to authenticated;

-- No direct client inserts, updates or deletes on the event log.
revoke insert, update, delete
on public.staff_application_events from anon, authenticated;
