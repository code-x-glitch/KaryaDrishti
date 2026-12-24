-- KaryaDrishti | 002 reference categories, assets and geospatial data
begin;
create table public.infrastructure_categories (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 description text,
 icon text,
 is_active boolean not null default true,
 display_order integer not null default 0,
 created_at timestamptz not null default now()
);
insert into public.infrastructure_categories(name,display_order) values
 ('Roads',1),('Streetlights',2),('Water Supply',3),('Drainage',4),('Sanitation',5),('Public Buildings',6),('Parks and Public Spaces',7),('Waste Management',8),('Other',99)
on conflict(name) do nothing;

create type public.asset_condition as enum ('excellent','good','fair','poor','critical');
create type public.asset_status as enum ('active','under_maintenance','inactive','retired');
create table public.assets (
 id uuid primary key default gen_random_uuid(),
 asset_code text not null unique,
 name text not null,
 category_id uuid references public.infrastructure_categories(id) on delete set null,
 asset_type text,
 department text,
 description text,
 address text,
 area text,
 ward text,
 landmark text,
 latitude double precision check(latitude is null or latitude between -90 and 90),
 longitude double precision check(longitude is null or longitude between -180 and 180),
 location extensions.geography(Point,4326),
 condition public.asset_condition not null default 'good',
 status public.asset_status not null default 'active',
 installation_date date,
 maintenance_frequency_days integer check(maintenance_frequency_days is null or maintenance_frequency_days > 0),
 manufacturer text,
 model text,
 serial_number text,
 estimated_cost numeric(14,2) check(estimated_cost is null or estimated_cost >= 0),
 warranty_expiry date,
 notes text,
 created_by uuid references public.profiles(id) on delete set null,
 deleted_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check((latitude is null)=(longitude is null))
);
create index assets_category_status_idx on public.assets(category_id,status) where deleted_at is null;
create index assets_location_gix on public.assets using gist(location);
create trigger assets_updated_at before update on public.assets for each row execute function public.set_updated_at();
create or replace function public.sync_asset_geography() returns trigger language plpgsql set search_path='' as $$
begin
 if new.latitude is null or new.longitude is null then new.location := null;
 else new.location := extensions.st_setsrid(extensions.st_makepoint(new.longitude,new.latitude),4326)::extensions.geography; end if;
 return new;
end; $$;
create trigger assets_sync_location before insert or update of latitude,longitude on public.assets for each row execute function public.sync_asset_geography();

create table public.asset_media (
 id uuid primary key default gen_random_uuid(),
 asset_id uuid not null references public.assets(id) on delete cascade,
 storage_path text not null unique,
 caption text,
 uploaded_by uuid references public.profiles(id) on delete set null,
 created_at timestamptz not null default now()
);
create table public.asset_condition_history (
 id uuid primary key default gen_random_uuid(),
 asset_id uuid not null references public.assets(id) on delete cascade,
 old_condition public.asset_condition,
 new_condition public.asset_condition not null,
 note text,
 changed_by uuid references public.profiles(id) on delete set null,
 created_at timestamptz not null default now()
);
create table public.asset_status_history (
 id uuid primary key default gen_random_uuid(),
 asset_id uuid not null references public.assets(id) on delete cascade,
 old_status public.asset_status,
 new_status public.asset_status not null,
 note text,
 changed_by uuid references public.profiles(id) on delete set null,
 created_at timestamptz not null default now()
);
create table public.asset_deletion_history (
 id uuid primary key default gen_random_uuid(),
 asset_id uuid not null,
 asset_code text not null,
 asset_name text not null,
 deleted_by uuid references public.profiles(id) on delete set null,
 deletion_reason text,
 deleted_at timestamptz not null default now()
);

alter table public.infrastructure_categories enable row level security;
alter table public.assets enable row level security;
alter table public.asset_media enable row level security;
alter table public.asset_condition_history enable row level security;
alter table public.asset_status_history enable row level security;
alter table public.asset_deletion_history enable row level security;
create policy infra_categories_read on public.infrastructure_categories for select to authenticated using(is_active or public.is_admin());
create policy infra_categories_admin_all on public.infrastructure_categories for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy assets_read_active on public.assets for select to authenticated using(deleted_at is null and public.is_active_user());
create policy assets_admin_all on public.assets for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy asset_media_read_active on public.asset_media for select to authenticated using(public.is_active_user() and exists(select 1 from public.assets a where a.id=asset_id and a.deleted_at is null));
create policy asset_media_admin_all on public.asset_media for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy asset_condition_admin_read on public.asset_condition_history for select to authenticated using(public.is_admin());
create policy asset_condition_admin_insert on public.asset_condition_history for insert to authenticated with check(public.is_admin());
create policy asset_status_admin_read on public.asset_status_history for select to authenticated using(public.is_admin());
create policy asset_status_admin_insert on public.asset_status_history for insert to authenticated with check(public.is_admin());
create policy asset_deletion_admin_read on public.asset_deletion_history for select to authenticated using(public.is_admin());
create policy asset_deletion_admin_insert on public.asset_deletion_history for insert to authenticated with check(public.is_admin());
commit;
