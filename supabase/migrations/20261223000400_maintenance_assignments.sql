-- KaryaDrishti | 004 maintenance schedules, work orders and assignment rounds
begin;
create type public.maintenance_priority as enum ('low','medium','high','critical');
create type public.maintenance_task_status as enum ('draft','open','offered','assigned','in_progress','awaiting_verification','rework_required','completed','cancelled');
create type public.assignment_offer_status as enum ('offered','accepted','declined','expired','withdrawn','replaced');
create type public.task_assignment_status as enum ('active','completed','removed','replaced');

create table public.maintenance_schedules (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 description text,
 asset_id uuid references public.assets(id) on delete set null,
 category_id uuid references public.infrastructure_categories(id) on delete set null,
 recurrence_rule text not null,
 starts_on date not null,
 ends_on date,
 next_run_at timestamptz,
 is_active boolean not null default true,
 created_by uuid references public.profiles(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(ends_on is null or ends_on>=starts_on)
);
create trigger maintenance_schedules_updated_at before update on public.maintenance_schedules for each row execute function public.set_updated_at();

create table public.maintenance_tasks (
 id uuid primary key default gen_random_uuid(),
 task_number bigint generated always as identity unique,
 title text not null,
 description text,
 category_id uuid references public.infrastructure_categories(id) on delete set null,
 asset_id uuid references public.assets(id) on delete set null,
 report_id uuid references public.reports(id) on delete set null,
 schedule_id uuid references public.maintenance_schedules(id) on delete set null,
 occurrence_date date,
 priority public.maintenance_priority not null default 'medium',
 status public.maintenance_task_status not null default 'open',
 scheduled_at timestamptz,
 due_at timestamptz,
 started_at timestamptz,
 completed_at timestamptz,
 admin_notes text,
 created_by uuid references public.profiles(id) on delete set null,
 archived_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(due_at is null or scheduled_at is null or due_at>=scheduled_at)
);
create index maintenance_tasks_status_due_idx on public.maintenance_tasks(status,due_at);
create index maintenance_tasks_report_idx on public.maintenance_tasks(report_id);
create index maintenance_tasks_asset_idx on public.maintenance_tasks(asset_id);
create trigger maintenance_tasks_updated_at before update on public.maintenance_tasks for each row execute function public.set_updated_at();
create unique index one_task_per_schedule_occurrence on public.maintenance_tasks(schedule_id,occurrence_date) where schedule_id is not null and occurrence_date is not null;

create table public.task_skill_requirements (
 task_id uuid not null references public.maintenance_tasks(id) on delete cascade,
 skill_category_id uuid not null references public.skill_categories(id) on delete restrict,
 minimum_proficiency text check(minimum_proficiency in ('beginner','intermediate','advanced','expert')),
 primary key(task_id,skill_category_id)
);
create table public.assignment_rounds (
 id uuid primary key default gen_random_uuid(),
 task_id uuid not null references public.maintenance_tasks(id) on delete cascade,
 round_number integer not null check(round_number>0),
 opened_by uuid references public.profiles(id) on delete set null,
 opened_at timestamptz not null default now(),
 offer_deadline timestamptz not null default (now()+interval '24 hours'),
 closed_at timestamptz,
 notes text,
 unique(task_id,round_number)
);
create table public.assignment_offers (
 id uuid primary key default gen_random_uuid(),
 round_id uuid not null references public.assignment_rounds(id) on delete cascade,
 staff_id uuid not null references public.profiles(id) on delete restrict,
 status public.assignment_offer_status not null default 'offered',
 offered_at timestamptz not null default now(),
 responded_at timestamptz,
 response_note text,
 unique(round_id,staff_id)
);
create index assignment_offers_staff_status_idx on public.assignment_offers(staff_id,status);
create table public.task_assignments (
 id uuid primary key default gen_random_uuid(),
 task_id uuid not null references public.maintenance_tasks(id) on delete cascade,
 staff_id uuid not null references public.profiles(id) on delete restrict,
 assignment_round_id uuid references public.assignment_rounds(id) on delete set null,
 status public.task_assignment_status not null default 'active',
 assigned_by uuid references public.profiles(id) on delete set null,
 assigned_at timestamptz not null default now(),
 ended_at timestamptz,
 unique(task_id,staff_id,assigned_at)
);
create index task_assignments_staff_active_idx on public.task_assignments(staff_id,status);
create index task_assignments_task_idx on public.task_assignments(task_id,status);
create table public.task_responsibilities (
 id uuid primary key default gen_random_uuid(),
 task_assignment_id uuid not null references public.task_assignments(id) on delete cascade,
 responsibility text not null,
 created_at timestamptz not null default now()
);
create table public.task_instruction_versions (
 id uuid primary key default gen_random_uuid(),
 task_id uuid not null references public.maintenance_tasks(id) on delete cascade,
 version_number integer not null check(version_number>0),
 instructions text not null,
 changed_by uuid references public.profiles(id) on delete set null,
 created_at timestamptz not null default now(),
 unique(task_id,version_number)
);
create table public.task_activity (
 id uuid primary key default gen_random_uuid(),
 task_id uuid not null references public.maintenance_tasks(id) on delete cascade,
 actor_id uuid references public.profiles(id) on delete set null,
 activity_type text not null,
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create table public.task_history (
 id uuid primary key default gen_random_uuid(),
 task_id uuid not null,
 task_number bigint not null,
 title text not null,
 asset_id uuid,
 report_id uuid,
 final_status public.maintenance_task_status not null,
 summary jsonb not null default '{}'::jsonb,
 archived_by uuid references public.profiles(id) on delete set null,
 archived_at timestamptz not null default now(),
 delete_after timestamptz not null
);
create or replace function public.set_task_history_delete_after() returns trigger
language plpgsql set search_path='' as $$
begin
 new.delete_after := new.archived_at + interval '30 days';
 return new;
end; $$;
create trigger task_history_delete_after
before insert or update of archived_at on public.task_history
for each row execute function public.set_task_history_delete_after();
create index task_history_expiry_idx on public.task_history(delete_after);
create table public.assignment_history (
 id uuid primary key default gen_random_uuid(),
 task_id uuid not null,
 staff_id uuid,
 assignment_status public.task_assignment_status not null,
 summary jsonb not null default '{}'::jsonb,
 archived_at timestamptz not null default now(),
 delete_after timestamptz not null
);
create or replace function public.set_assignment_history_delete_after() returns trigger
language plpgsql set search_path='' as $$
begin
 new.delete_after := new.archived_at + interval '30 days';
 return new;
end; $$;
create trigger assignment_history_delete_after
before insert or update of archived_at on public.assignment_history
for each row execute function public.set_assignment_history_delete_after();
create index assignment_history_expiry_idx on public.assignment_history(delete_after);

alter table public.maintenance_schedules enable row level security;
alter table public.maintenance_tasks enable row level security;
alter table public.task_skill_requirements enable row level security;
alter table public.assignment_rounds enable row level security;
alter table public.assignment_offers enable row level security;
alter table public.task_assignments enable row level security;
alter table public.task_responsibilities enable row level security;
alter table public.task_instruction_versions enable row level security;
alter table public.task_activity enable row level security;
alter table public.task_history enable row level security;
alter table public.assignment_history enable row level security;
create policy schedules_admin_all on public.maintenance_schedules for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy tasks_read_admin_or_assigned on public.maintenance_tasks for select to authenticated using(public.is_admin() or exists(select 1 from public.task_assignments ta where ta.task_id=id and ta.staff_id=(select auth.uid()) and ta.status='active'));
create policy tasks_admin_all on public.maintenance_tasks for all to authenticated using(public.is_admin()) with check(public.is_admin());
-- Staff progress is recorded through task_activity and verification_submissions; they cannot directly set task status.
create policy task_skill_read_admin_assigned on public.task_skill_requirements for select to authenticated using(public.is_admin() or exists(select 1 from public.task_assignments ta where ta.task_id=task_skill_requirements.task_id and ta.staff_id=(select auth.uid()) and ta.status='active'));
create policy task_skill_admin_all on public.task_skill_requirements for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy rounds_read_admin_or_offered on public.assignment_rounds for select to authenticated using(public.is_admin() or exists(select 1 from public.assignment_offers ao where ao.round_id=id and ao.staff_id=(select auth.uid())));
create policy rounds_admin_all on public.assignment_rounds for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy offers_read_own_admin on public.assignment_offers for select to authenticated using(staff_id=(select auth.uid()) or public.is_admin());
create policy offers_staff_respond on public.assignment_offers for update to authenticated using(staff_id=(select auth.uid()) and status='offered') with check(staff_id=(select auth.uid()) and status in ('accepted','declined'));
create policy offers_admin_all on public.assignment_offers for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy assignments_read_own_admin on public.task_assignments for select to authenticated using(staff_id=(select auth.uid()) or public.is_admin());
create policy assignments_admin_all on public.task_assignments for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy responsibilities_read_related on public.task_responsibilities for select to authenticated using(public.is_admin() or exists(select 1 from public.task_assignments ta where ta.id=task_assignment_id and ta.staff_id=(select auth.uid())));
create policy responsibilities_admin_all on public.task_responsibilities for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy instructions_read_related on public.task_instruction_versions for select to authenticated using(public.is_admin() or exists(select 1 from public.task_assignments ta where ta.task_id=task_instruction_versions.task_id and ta.staff_id=(select auth.uid()) and ta.status='active'));
create policy instructions_admin_all on public.task_instruction_versions for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy activity_read_related on public.task_activity for select to authenticated using(public.is_admin() or exists(select 1 from public.task_assignments ta where ta.task_id=task_activity.task_id and ta.staff_id=(select auth.uid())));
create policy activity_insert_related on public.task_activity for insert to authenticated with check(actor_id=(select auth.uid()) and exists(select 1 from public.task_assignments ta where ta.task_id=task_activity.task_id and ta.staff_id=(select auth.uid()) and ta.status='active'));
create policy activity_admin_all on public.task_activity for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy task_history_admin_or_staff_read on public.task_history for select to authenticated using(public.is_admin() or exists(select 1 from public.assignment_history ah where ah.task_id=task_id and ah.staff_id=(select auth.uid())));
create policy task_history_admin_manage on public.task_history for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy assignment_history_read_related on public.assignment_history for select to authenticated using(public.is_admin() or staff_id=(select auth.uid()));
create policy assignment_history_admin_manage on public.assignment_history for all to authenticated using(public.is_admin()) with check(public.is_admin());
commit;
