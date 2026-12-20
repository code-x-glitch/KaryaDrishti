# KaryaDrishti — Database Design (Planned, NOT implemented)

Phase 1 includes only a Supabase client placeholder (`src/lib/supabase.ts`) and env keys in `.env.example`. **No schema, migrations, RLS, auth, storage, or data operations are implemented.**

## Planned architecture (later phases)

- **Platform:** Supabase (Postgres + Auth + Storage + RLS).
- **Core entities (planned):** profiles/users (role: citizen/staff/admin), staff_applications, reports, report_media, report_status_history, assets (asset registry), asset_locations, maintenance_tasks/assignments (incl. group assignment), maintenance_schedules/calendar, task_updates/verifications, notifications, feedback/suggestions, activity/history logs, analytics aggregates/materialized views (as needed).
- **Key relationships (planned):** citizen -> reports; report -> asset/location; report -> assignments/tasks -> staff; tasks -> status history/verification; assets -> maintenance schedules/tasks; users -> notifications.
- **Security (planned):** RLS per role; least-privilege anon/authenticated access; service-role key never exposed to client.
- **Files:** report images/media in Supabase Storage with controlled access.

## Status

- Schema: not created
- Auth/RLS: not configured
- Storage: not configured
- Client wiring: placeholder only (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
