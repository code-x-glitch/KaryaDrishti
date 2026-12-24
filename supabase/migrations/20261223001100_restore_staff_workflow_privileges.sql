-- Restore trusted server-side permissions for the Staff application workflow.
-- RLS remains enabled; no permissions are granted to anon or authenticated.

GRANT SELECT, INSERT, UPDATE
ON TABLE public.staff_applications
TO service_role;

GRANT SELECT
ON TABLE public.profiles
TO service_role;

GRANT SELECT, INSERT
ON TABLE public.staff_application_events
TO service_role;
