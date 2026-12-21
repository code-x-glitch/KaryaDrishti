
-- ============================================
-- KaryaDrishti: User Profiles and Role Management
-- Migration 002
-- ============================================

-- 1. Define application roles
create type public.app_role as enum (
  'citizen',
  'staff',
  'admin'
);

-- 2. Define account status
create type public.account_status as enum (
  'active',
  'suspended'
);

-- 3. Create user profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete restrict,

  full_name text not null default '',
  phone text,

  role public.app_role not null default 'citizen',

  account_status public.account_status
    not null default 'active',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Enable Row Level Security
alter table public.profiles enable row level security;

-- 5. Users can view their own profile
create policy "Users can view own profile"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()));

-- 6. Users can update their own profile
create policy "Users can update own profile"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- 7. Protect role and account status from self-editing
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
  end if;

  new.updated_at = now();
  return new;
end;
$$;

create trigger protect_profile_updates
before update on public.profiles
for each row
execute function public.guard_profile_updates();

-- 8. Automatically create a citizen profile after signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      'New user'
    ),
    'citizen'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();
