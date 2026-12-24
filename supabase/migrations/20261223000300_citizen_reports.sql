-- KaryaDrishti | 003 citizen reports, discussion, links and history
begin;
create type public.report_status as enum ('submitted','under_review','approved','assigned','in_progress','awaiting_verification','resolved','rejected','closed');
create type public.report_visibility as enum ('private','public_full');
create table public.reports (
 id uuid primary key default gen_random_uuid(),
 report_number bigint generated always as identity unique,
 citizen_id uuid not null references public.profiles(id) on delete restrict,
 category_id uuid references public.infrastructure_categories(id) on delete set null,
 title text not null check(length(trim(title)) between 4 and 180),
 description text not null check(length(trim(description)) between 5 and 10000),
 location_label text not null,
 address text,
 latitude double precision check(latitude is null or latitude between -90 and 90),
 longitude double precision check(longitude is null or longitude between -180 and 180),
 location extensions.geography(Point,4326),
 status public.report_status not null default 'submitted',
 visibility public.report_visibility not null default 'private',
 admin_notes text,
 reviewed_by uuid references public.profiles(id) on delete set null,
 reviewed_at timestamptz,
 resolved_at timestamptz,
 archived_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check((latitude is null)=(longitude is null))
);
create index reports_citizen_created_idx on public.reports(citizen_id,created_at desc);
create index reports_status_created_idx on public.reports(status,created_at desc);
create index reports_location_gix on public.reports using gist(location);
create trigger reports_updated_at before update on public.reports for each row execute function public.set_updated_at();
create or replace function public.sync_report_geography() returns trigger language plpgsql set search_path='' as $$
begin
 if new.latitude is null or new.longitude is null then new.location := null;
 else new.location := extensions.st_setsrid(extensions.st_makepoint(new.longitude,new.latitude),4326)::extensions.geography; end if;
 return new;
end; $$;
create trigger reports_sync_location before insert or update of latitude,longitude on public.reports for each row execute function public.sync_report_geography();

create table public.report_media (
 id uuid primary key default gen_random_uuid(),
 report_id uuid not null references public.reports(id) on delete cascade,
 storage_path text not null unique,
 caption text,
 uploaded_by uuid not null references public.profiles(id) on delete restrict,
 created_at timestamptz not null default now()
);
create table public.report_comments (
 id uuid primary key default gen_random_uuid(),
 report_id uuid not null references public.reports(id) on delete cascade,
 author_id uuid not null references public.profiles(id) on delete restrict,
 body text not null check(length(trim(body)) between 1 and 5000),
 is_internal boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.report_status_history (
 id uuid primary key default gen_random_uuid(),
 report_id uuid not null references public.reports(id) on delete cascade,
 old_status public.report_status,
 new_status public.report_status not null,
 note text,
 changed_by uuid references public.profiles(id) on delete set null,
 created_at timestamptz not null default now()
);
create table public.report_asset_links (
 report_id uuid not null references public.reports(id) on delete cascade,
 asset_id uuid not null references public.assets(id) on delete restrict,
 linked_by uuid references public.profiles(id) on delete set null,
 note text,
 created_at timestamptz not null default now(),
 primary key(report_id,asset_id)
);
create table public.report_history (
 id uuid primary key default gen_random_uuid(),
 report_id uuid not null,
 report_number bigint not null,
 citizen_id uuid,
 title text not null,
 category_name text,
 final_status public.report_status not null,
 summary jsonb not null default '{}'::jsonb,
 archived_by uuid references public.profiles(id) on delete set null,
 archived_at timestamptz not null default now(),
 delete_after timestamptz not null
);
create or replace function public.set_report_history_delete_after() returns trigger
language plpgsql set search_path='' as $$
begin
 new.delete_after := new.archived_at + interval '30 days';
 return new;
end; $$;
create trigger report_history_delete_after
before insert or update of archived_at on public.report_history
for each row execute function public.set_report_history_delete_after();
create index report_history_expiry_idx on public.report_history(delete_after);

-- Base report data is private to its citizen and administrators. Public map/list uses the safe view.
alter table public.reports enable row level security;
alter table public.report_media enable row level security;
alter table public.report_comments enable row level security;
alter table public.report_status_history enable row level security;
alter table public.report_asset_links enable row level security;
alter table public.report_history enable row level security;
create policy reports_read_owner_admin on public.reports for select to authenticated using(citizen_id=(select auth.uid()) or public.is_admin() or (public.is_staff() and status in ('assigned','in_progress','awaiting_verification')));
create policy reports_citizen_insert on public.reports for insert to authenticated with check(citizen_id=(select auth.uid()) and public.current_user_role()='citizen' and public.is_active_user() and status='submitted' and visibility='private');
create policy reports_admin_update on public.reports for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy report_media_read_related on public.report_media for select to authenticated using(exists(select 1 from public.reports r where r.id=report_id and (r.citizen_id=(select auth.uid()) or public.is_admin() or public.is_staff())));
create policy report_media_owner_insert on public.report_media for insert to authenticated with check(uploaded_by=(select auth.uid()) and exists(select 1 from public.reports r where r.id=report_id and r.citizen_id=(select auth.uid())));
create policy report_media_admin_all on public.report_media for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy report_comments_read_related on public.report_comments for select to authenticated using(exists(select 1 from public.reports r where r.id=report_id and (r.citizen_id=(select auth.uid()) or public.is_admin() or public.is_staff())) and (not is_internal or public.is_admin() or public.is_staff()));
create policy report_comments_insert_related on public.report_comments for insert to authenticated with check(author_id=(select auth.uid()) and public.is_active_user() and exists(select 1 from public.reports r where r.id=report_id and (r.citizen_id=(select auth.uid()) or public.is_admin() or public.is_staff())) and (not is_internal or public.is_admin() or public.is_staff()));
create policy report_comments_admin_manage on public.report_comments for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy report_status_history_read_related on public.report_status_history for select to authenticated using(public.is_admin() or exists(select 1 from public.reports r where r.id=report_id and r.citizen_id=(select auth.uid())) or public.is_staff());
create policy report_status_history_admin_insert on public.report_status_history for insert to authenticated with check(public.is_admin());
create policy report_asset_links_admin_all on public.report_asset_links for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy report_asset_links_related_read on public.report_asset_links for select to authenticated using(public.is_admin() or exists(select 1 from public.reports r where r.id=report_id and r.citizen_id=(select auth.uid())) or public.is_staff());
create policy report_history_owner_admin_read on public.report_history for select to authenticated using(public.is_admin() or citizen_id=(select auth.uid()));

create view public.public_reports with (security_invoker=true) as
 select r.id,r.report_number,r.title,r.description,r.location_label,r.latitude,r.longitude,r.status,r.created_at,r.resolved_at,c.name as category
 from public.reports r left join public.infrastructure_categories c on c.id=r.category_id
 where r.visibility='public_full' and r.status in ('approved','assigned','in_progress','awaiting_verification','resolved','closed');
-- View grants do not bypass RLS; public access is deliberately not granted here.
grant select on public.public_reports to authenticated;
commit;
