-- KaryaDrishti | 006 storage, operational policies, restricted map RPC and retention cleanup
begin;
-- Private buckets: use signed URLs and row-level authorization. Never make evidence buckets public.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('report-media','report-media',false,10485760,array['image/jpeg','image/png','image/webp']),
 ('asset-media','asset-media',false,10485760,array['image/jpeg','image/png','image/webp']),
 ('maintenance-evidence','maintenance-evidence',false,15728640,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do update set public=false;

-- Object paths are: <entity UUID>/<filename>. Access is checked against the related row.
create policy report_media_storage_read on storage.objects for select to authenticated using(
 bucket_id='report-media' and exists(select 1 from public.report_media rm join public.reports r on r.id=rm.report_id where rm.storage_path=name and (r.citizen_id=(select auth.uid()) or public.is_admin() or public.is_staff()))
);
create policy report_media_storage_insert on storage.objects for insert to authenticated with check(
 bucket_id='report-media' and exists(select 1 from public.reports r where r.id::text=split_part(name,'/',1) and r.citizen_id=(select auth.uid()))
);
create policy asset_media_storage_read on storage.objects for select to authenticated using(
 bucket_id='asset-media' and (public.is_admin() or exists(select 1 from public.asset_media am join public.assets a on a.id=am.asset_id where am.storage_path=name and a.deleted_at is null))
);
create policy asset_media_storage_admin_insert on storage.objects for insert to authenticated with check(bucket_id='asset-media' and public.is_admin());
create policy evidence_storage_read on storage.objects for select to authenticated using(
 bucket_id='maintenance-evidence' and (public.is_admin() or exists(select 1 from public.verification_evidence ve join public.verification_submissions vs on vs.id=ve.submission_id where ve.storage_path=name and (vs.submitted_by=(select auth.uid()) or exists(select 1 from public.task_assignments ta where ta.task_id=vs.task_id and ta.staff_id=(select auth.uid())))))
);
create policy evidence_storage_insert on storage.objects for insert to authenticated with check(
 bucket_id='maintenance-evidence' and exists(select 1 from public.verification_submissions vs where vs.id::text=split_part(name,'/',1) and vs.submitted_by=(select auth.uid()))
);

-- A bounded public map interface. Only reports explicitly approved for public_full visibility appear.
create or replace function public.get_public_report_map(p_limit integer default 500)
returns table(report_id uuid, report_number bigint, title text, category text, status public.report_status, latitude double precision, longitude double precision, location_label text, created_at timestamptz)
language sql stable security definer set search_path='' as $$
 select r.id,r.report_number,r.title,c.name,r.status,r.latitude,r.longitude,r.location_label,r.created_at
 from public.reports r left join public.infrastructure_categories c on c.id=r.category_id
 where r.visibility='public_full' and r.status in ('approved','assigned','in_progress','awaiting_verification','resolved','closed')
 order by r.created_at desc limit least(greatest(coalesce(p_limit,500),1),1000);
$$;
revoke all on function public.get_public_report_map(integer) from public;
grant execute on function public.get_public_report_map(integer) to anon,authenticated;

-- Retention is per-record: feedback 30d from submission; history 30d from archive;
-- notifications remain indefinitely until read, then 24h from that notification's read_at.
create or replace function public.run_retention_cleanup()
returns jsonb language plpgsql security definer set search_path='' as $$
declare f integer; rh integer; th integer; ah integer; n integer;
begin
 delete from public.feedback where delete_after <= now(); get diagnostics f = row_count;
 delete from public.report_history where delete_after <= now(); get diagnostics rh = row_count;
 delete from public.task_history where delete_after <= now(); get diagnostics th = row_count;
 delete from public.assignment_history where delete_after <= now(); get diagnostics ah = row_count;
 delete from public.notifications where delete_after is not null and delete_after <= now(); get diagnostics n = row_count;
 return jsonb_build_object('feedback_deleted',f,'report_history_deleted',rh,'task_history_deleted',th,'assignment_history_deleted',ah,'notifications_deleted',n,'executed_at',now());
end; $$;
revoke all on function public.run_retention_cleanup() from public,anon,authenticated;
-- Invoke only from a trusted scheduled server-side job using the service role.
grant execute on function public.run_retention_cleanup() to service_role;

-- Guard against a staff member reviewing their own work even if application code is faulty.
create or replace function public.prevent_self_verification_review() returns trigger
language plpgsql set search_path='' as $$
declare submitter uuid;
begin
 select submitted_by into submitter from public.verification_submissions where id=new.submission_id;
 if submitter is null then raise exception 'Verification submission not found'; end if;
 if submitter=new.reviewed_by then raise exception 'A staff member cannot verify their own work'; end if;
 if not exists(select 1 from public.profiles p where p.id=new.reviewed_by and p.role='admin' and p.account_status='active') then
   raise exception 'Only an active administrator can review verification';
 end if;
 return new;
end; $$;
create trigger verification_review_guard before insert or update on public.verification_reviews for each row execute function public.prevent_self_verification_review();

-- Revoke default broad access; policies and explicit grants define the intended API surface.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
grant usage on schema public to anon,authenticated;
grant usage on schema extensions to authenticated;
grant select,insert,update,delete on all tables in schema public to authenticated;
grant usage,select on all sequences in schema public to authenticated;
-- Re-apply sensitive column/table restrictions after the baseline table grants above.
revoke update on public.profiles from authenticated;
grant update(full_name,phone,address,preferred_language,avatar_path) on public.profiles to authenticated;
revoke update on public.notifications from authenticated;
-- Keep admin-only and server-managed tables protected by RLS; grants alone do not bypass it.
commit;
