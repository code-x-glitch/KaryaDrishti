-- Allow trusted Edge Functions to provision and update staff profiles.
-- No permissions are granted to anon or authenticated users.

GRANT SELECT, INSERT, UPDATE
ON TABLE public.profiles
TO service_role;
