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

## What Phase 1 includes

- Official brand tokens (Deep Navy/Teal/Aqua/Amber) and semantic status tokens.
- Light/dark theme with localStorage persistence and early no-flash apply.
- Reusable UI: buttons, cards, badges, inputs/select/textarea/checkbox, skeleton, toast, dialog.
- Public layout + pages: Home, About, How It Works, Search Reports, Track Report, Community Map, Public Maintenance Calendar, Contact, Privacy Policy, Terms, 404.
- Auth layout + pages: Login, Register, Forgot Password (visual only).
- Dashboard layout (collapsible sidebar, top bar, mobile drawer) for Citizen/Staff/Admin with role nav and placeholder pages.
- Temporary dev-only route guard (`VITE_DEV_BYPASS_AUTH=true` previews dashboards). **Not real auth.**

## What Phase 1 does NOT include (by design)

No Supabase schema, real auth/registration/password reset, role approval, profile DB ops, report submission, asset CRUD, assignments, maintenance workflows, verification, history retention, notification backend, analytics calculations, or scheduled jobs.

## Setup

```bash
npm install
cp .env.example .env   # optional; keep empty in Phase 1
npm run dev
```

To preview dashboard routes locally (dev-only guard):
```bash
cp .env.example .env.local   # then set VITE_DEV_BYPASS_AUTH=true
npm run dev                  # restart the dev server after editing env files
```

`VITE_DEV_BYPASS_AUTH` is read only by the development server. Vite caches env
files at server start, so a running server must be restarted after the flag
changes. The guard also checks `import.meta.env.DEV`, so the bypass is removed
from production builds and cannot be enabled there. It is not authentication.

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
