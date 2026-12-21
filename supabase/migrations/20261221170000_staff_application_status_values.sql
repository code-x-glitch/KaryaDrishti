-- KaryaDrishti: add provisioning states in their own migration.
-- Keep this file separate: PostgreSQL requires a newly-added enum value to be
-- committed before a later statement/migration can use it.
alter type public.staff_application_status
  add value if not exists 'approved_pending_account_creation';

alter type public.staff_application_status
  add value if not exists 'account_creation_failed';
