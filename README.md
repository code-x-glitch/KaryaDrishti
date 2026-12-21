# KaryaDrishti — Phase 1 Foundation

**KaryaDrishti**  
*A Clearer Vision for Better Public Infrastructure.*

Phase 1 delivers the frontend foundation for KaryaDrishti: project architecture, brand/design system, reusable UI components, public/auth/dashboard layouts, routing, theme/language foundations, and visual placeholder pages. **No real business workflows or production database connections are implemented in this phase.**

## Stack (actual installed)

- React 19.2.5 + TypeScript 5.9.3
- Vite 8.0.8 (`@vitejs/plugin-react` 6.0.1)
- React Router DOM 7.14.0
- Tailwind CSS 4.2.2 (`@tailwindcss/vite`)
- Framer Motion 12.38.0 (subtle transitions; respects reduced motion)
- Lucide React 1.8.0
- React Hook Form 7.72.1 + Zod 4.3.6 + `@hookform/resolvers` 5.2.2 (foundation only)
- TanStack Query 5.97.0 (provider wired)
- Leaflet 1.9.4 + React Leaflet 5.0.0 (map placeholders; data not connected)
- Supabase JS 2.103.0 (client placeholder only; no schema/auth/RLS)
- i18next 26.1.1 + react-i18next 17.0.2 (EN/KN/HI foundation)
- Vitest 4.1.4 + Testing Library + jsdom

## Current implemented foundation (Phase 1 + auth/application workflow implementation)

- Official brand tokens (Deep Navy/Teal/Aqua/Amber) and semantic status tokens.
- Light/dark theme with localStorage persistence and early no-flash apply.
- Reusable UI: buttons, cards, badges, inputs/select/textarea/checkbox, skeleton, toast, dialog.
- Public layout + pages: Home, About, How It Works, Search Reports, Track Report, Community Map, Public Maintenance Calendar, Contact, Privacy Policy, Terms, 404.
- Auth layout + pages: Login, Register, Forgot Password.
- Dashboard layout (collapsible sidebar, top bar, mobile drawer) for Citizen/Staff/Admin with role-aware navigation.
- Supabase client config (publishable/anon key; service-role never used in frontend).
- AuthProvider + real session/profile loading, role-based protected routes, logout.
- Citizen registration (real Supabase sign-up; citizen profile created by DB trigger).
- Direct Maintenance Staff application (no active citizen/staff dashboard account before approval; submitted via Edge Function).
- Citizen-to-Staff conversion application from Citizen Settings (same account, same user ID).
- Admin Staff Applications review page (approve/reject, review note, history view).
- Direct-applicant status check page (`/application-status`) using application ID + email + one-time status token.

## Still not implemented / requires manual configuration

- Production Supabase migration application (migration SQL is included but **not executed**).
- Edge Function deployment and Supabase secrets/redirect configuration.
- Email templates/custom SMTP confirmation/invite behavior (depends on Supabase project settings).
- Report submission, asset CRUD, assignments, maintenance workflows, verification, history retention, notification backend, analytics calculations, scheduled jobs.
- Full i18n coverage for every newly added workflow string (core EN keys added; KN/HI needs full parity review).

## Setup

```bash
npm install
cp .env.example .env.local
# Fill VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

### Dev-only dashboard preview (visual QA only)

```bash
# .env.local
VITE_DEV_BYPASS_AUTH=true
```

`VITE_DEV_BYPASS_AUTH` is read only by the development server and is removed from production builds by `import.meta.env.DEV`.
It does **not** bypass Supabase Auth, RLS, or Edge Function authorization. Use it only for local visual preview.

## Supabase configuration (manual / owner-approved)

1. **Do not run SQL automatically against Production.** Review `supabase/migrations/004_staff_application_workflows.sql` first.
2. Apply migrations in order (001–004) to the target environment after approval.
3. Deploy Edge Functions (requires Supabase CLI/project access):
   - `submit-staff-application`
   - `review-staff-application`
   - `staff-application-status`
4. Set Edge Function secrets (Supabase project secrets, never frontend):
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_ANON_KEY` (or publishable key for user-context client)
   - `APP_SITE_URL` (e.g. `http://localhost:5173` for local, real domain for deployed app)
5. Supabase Auth settings:
   - Enable email confirmations as desired for citizen registration.
   - Configure Site URL / Redirect URLs to include:
     - `http://localhost:5173/login`
     - `http://localhost:5173/forgot-password`
     - production equivalents.
6. Ensure email delivery is configured in Supabase so confirmation/invite/reset emails can be sent.

## Account workflows (implemented)

### Citizen registration
Register -> Citizen -> submit form -> Supabase Auth sign-up -> DB trigger creates citizen profile -> email confirmation (if enabled) -> login -> `/citizen/dashboard`.

### Direct Maintenance Staff application
Register -> Maintenance Staff -> submit application (Edge Function) -> pending review (no citizen/staff dashboard access) -> admin approves (Edge Function provisions/invites staff auth user + staff profile) -> applicant sets password via invite/recovery link -> login -> `/staff/dashboard`.

### Existing Citizen conversion
Citizen signs in -> Settings -> Apply for Maintenance Staff Account -> submits application (Edge Function) -> pending (citizen access remains) -> admin approves -> DB trigger converts same profile `citizen -> staff` (same user ID) -> next profile refresh/login routes to `/staff/dashboard`.

### Admin review
Admin signs in -> Admin -> Staff Applications -> review details/history -> approve/reject with note. Only active admin profiles can review (RLS + Edge Function checks).

## Scripts

- `npm run dev` — dev server
- `npm run build` — typecheck + production build
- `npm run preview` — preview build
- `npm run typecheck` — TypeScript (`tsc -b`)
- `npm run test` — Vitest
- `npm run lint` — oxlint

## Project structure

See `src/` feature-based structure (`app/`, `components/`, `features/`, `lib/`, `styles/`, `types/`, `i18n/`, `tests/`). Presentation, routing/providers, and service placeholders are separated.

## Missing / owner-supplied assets

- **Official KaryaDrishti logo file**: not found in workspace. A neutral placeholder mark is used in code (`BrandMark`) and must be replaced with the official supplied logo (preserve design/colors/proportions). Do not replace with a generated logo.
- **Custom 3D hero city infrastructure illustration**: final artwork not supplied. Homepage uses a clearly labelled SVG placeholder.

## Notes

- Demo/sample labels are shown where placeholder data appears; no fabricated live system metrics.
- Real authentication/authorization, data, and workflows are planned for later phases.
