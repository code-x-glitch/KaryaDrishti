-- KaryaDrishti: align staff application status-token expiry with the deployed Edge Functions.
-- Safe additive migration: does not modify or delete existing applications.
begin;

alter table public.staff_applications
  add column if not exists status_token_expires_at timestamptz;

-- Existing token hashes (if any) receive a bounded validity window based on submission time.
update public.staff_applications
set status_token_expires_at = created_at + interval '30 days'
where status_token_hash is not null
  and status_token_expires_at is null;

create index if not exists staff_applications_status_token_expiry_idx
  on public.staff_applications(status_token_expires_at)
  where status_token_hash is not null;

comment on column public.staff_applications.status_token_expires_at is
  'Expiry timestamp for the one-time-issued direct staff application status token; checked by the staff-application-status Edge Function.';

commit;
