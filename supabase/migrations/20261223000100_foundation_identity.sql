-- KaryaDrishti | 001 Foundation, identity, skills and staff applications
begin;
create extension if not exists pgcrypto with schema extensions;
create extension if not exists postgis with schema extensions;

create type public.app_role as enum ('citizen','staff','admin');
create type public.account_status as enum ('active','suspended');
create type public.staff_application_source as enum ('direct_registration','citizen_conversion');
create type public.staff_application_status as enum ('pending','approved_pending_account_creation','approved','rejected','account_creation_failed');

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end; $$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete restrict,
  full_name text not null check (length(trim(full_name)) between 1 and 160),
  phone text,
  address text,
  role public.app_role not null default 'citizen',
  account_status public.account_status not null default 'active',
  preferred_language text not null default 'en' check (preferred_language in ('en','kn','hi')),
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_role_status_idx on public.profiles(role,account_status);
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

-- Auth metadata may supply a display name only. Role is always assigned by the database.
create or replace function public.handle_new_auth_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,full_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'),''), split_part(coalesce(new.email,''),'@',1), 'New user'))
  on conflict (id) do nothing;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_auth_user();

create table public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.profile_skills (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  skill_category_id uuid not null references public.skill_categories(id) on delete restrict,
  proficiency text check (proficiency in ('beginner','intermediate','advanced','expert')),
  years_experience numeric(4,1) check (years_experience is null or years_experience >= 0),
  created_at timestamptz not null default now(),
  primary key(profile_id,skill_category_id)
);

create table public.staff_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  application_source public.staff_application_source not null,
  applicant_full_name text not null check (length(trim(applicant_full_name)) between 1 and 160),
  applicant_email text,
  applicant_phone text,
  applicant_address text,
  skills text[] not null default '{}',
  experience_years integer not null default 0 check (experience_years >= 0),
  qualifications text,
  preferred_categories text[] not null default '{}',
  message text,
  status public.staff_application_status not null default 'pending',
  review_note text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  submitted_from_profile_id uuid references public.profiles(id) on delete set null,
  provisioned_auth_user_id uuid references auth.users(id) on delete set null,
  provisioning_error text,
  status_token_hash text unique,
  last_status_change_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint staff_app_source_user_check check (
    (application_source='direct_registration' and user_id is null) or
    (application_source='citizen_conversion' and user_id is not null)
  )
);
create unique index one_pending_staff_application_per_user on public.staff_applications(user_id)
  where user_id is not null and status in ('pending','approved_pending_account_creation','account_creation_failed');
create index staff_applications_status_created_idx on public.staff_applications(status,created_at desc);
create trigger staff_applications_updated_at before update on public.staff_applications for each row execute function public.set_updated_at();

create table public.staff_application_events (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.staff_applications(id) on delete cascade,
  old_status public.staff_application_status,
  new_status public.staff_application_status not null,
  actor_id uuid references public.profiles(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);
create index staff_application_events_application_idx on public.staff_application_events(application_id,created_at);

create or replace function public.current_user_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid()) and account_status='active' limit 1;
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$ select coalesce(public.current_user_role()='admin',false); $$;
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$ select coalesce(public.current_user_role()='staff',false); $$;
create or replace function public.is_active_user() returns boolean
language sql stable security definer set search_path = '' as $$ select exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.account_status='active'); $$;
revoke all on function public.current_user_role(),public.is_admin(),public.is_staff(),public.is_active_user() from public, anon;
grant execute on function public.current_user_role(),public.is_admin(),public.is_staff(),public.is_active_user() to authenticated;

alter table public.profiles enable row level security;
alter table public.skill_categories enable row level security;
alter table public.profile_skills enable row level security;
alter table public.staff_applications enable row level security;
alter table public.staff_application_events enable row level security;
create policy profiles_select_self_or_admin on public.profiles for select to authenticated using(id=(select auth.uid()) or public.is_admin());
create policy profiles_update_self_safe on public.profiles for update to authenticated using(id=(select auth.uid()) and public.is_active_user()) with check(id=(select auth.uid()) and role=(select public.current_user_role()));
create policy profiles_admin_update on public.profiles for update to authenticated using(public.is_admin()) with check(public.is_admin());
-- Prevent role/account-status escalation at the SQL privilege layer, not only in UI validation.
revoke update on public.profiles from authenticated;
grant update(full_name,phone,address,preferred_language,avatar_path) on public.profiles to authenticated;
create policy skill_categories_read_active on public.skill_categories for select to authenticated using(is_active or public.is_admin());
create policy profile_skills_read_self_admin on public.profile_skills for select to authenticated using(profile_id=(select auth.uid()) or public.is_admin());
create policy profile_skills_manage_self on public.profile_skills for all to authenticated using(profile_id=(select auth.uid()) and public.is_active_user()) with check(profile_id=(select auth.uid()) and public.is_active_user());
create policy staff_applications_read_owner_admin on public.staff_applications for select to authenticated using(user_id=(select auth.uid()) or public.is_admin());
create policy staff_applications_admin_manage on public.staff_applications for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy staff_application_events_read_owner_admin on public.staff_application_events for select to authenticated using(public.is_admin() or exists(select 1 from public.staff_applications a where a.id=application_id and a.user_id=(select auth.uid())));
create policy staff_application_events_admin_insert on public.staff_application_events for insert to authenticated with check(public.is_admin());

insert into public.skill_categories(name) values
 ('Electrical'),('Plumbing'),('Civil works'),('Road maintenance'),('Drainage'),('Water supply'),('Sanitation'),('Welding'),('Carpentry'),('Painting'),('HVAC'),('General maintenance')
on conflict(name) do nothing;
commit;
