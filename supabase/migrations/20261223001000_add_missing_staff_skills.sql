ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS staff_skills text[] NOT NULL DEFAULT '{}'::text[];

NOTIFY pgrst, 'reload schema';
