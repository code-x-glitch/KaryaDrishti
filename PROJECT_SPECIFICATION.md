# KaryaDrishti — Master Project Specification (Preserved)

> This document preserves the approved project requirements supplied for Phase 1. It is the single source of truth. Phase 1 implements only the foundation/visual/layout scope explicitly allowed below; business workflows and backend are deferred to later phases.

## 1. Project objective

Build a web-based public infrastructure management platform (KaryaDrishti, "A Clearer Vision for Better Public Infrastructure") supporting: citizens reporting public infrastructure problems; maintenance staff receiving/completing assigned work; administrators managing reports, infrastructure assets and maintenance; a public infrastructure map; routine maintenance scheduling; notifications, analytics and history; multilingual and responsive interfaces.

Phase 1 establishes project architecture, design system, reusable UI components, navigation and initial page layouts. Phase 1 does not implement actual business workflows or connect to the production database.

## 2. Strict project instructions

1. The approved KaryaDrishti Master Project Specification is the single source of truth.
2. Do not invent, remove, simplify or modify approved requirements.
3. Do not replace the official project logo.
4. Do not use a generic dashboard template without applying the specified branding.
5. Do not choose a different colour palette.
6. Do not install paid dependencies or introduce paid services.
7. Do not overwrite existing project files without inspecting them.
8. Do not claim functionality exists when only a visual placeholder has been created.
9. Do not begin subsequent phases automatically.
10. Report any technical conflict before making a decision that changes an approved requirement.

## 3. Technology stack

Frontend React 19; TypeScript; Vite; React Router; Tailwind CSS; Framer Motion; Lucide React; React Hook Form; Zod; @hookform/resolvers; TanStack Query; Leaflet and React Leaflet; Supabase client architecture (prep only); Vitest; React Testing Library. Compatible stable versions; document actual installed versions. Strict TypeScript.

## 4. Official brand identity

- Name: KaryaDrishti. Tagline: A Clearer Vision for Better Public Infrastructure.
- Official logo supplied by project owner: preserve original design/colours/proportions; never stretch/distort; clear on light/dark. If missing, create asset placeholder and report; never create replacement logo.
- Design: premium civic-technology, Apple Liquid Glass inspiration (selective). Modern, professional, clean, trustworthy, spacious, technologically advanced, easy to navigate. Use translucent nav, subtle blur, soft shadows, fine borders, layered surfaces, gentle gradients, smooth transitions. Do not make every element transparent. Text/tables/forms must remain readable. Avoid excessive gradients/animations/oversized headings/crowded dashboards/unnecessary decoration/generic templates/low contrast/excessive blur.

## 5. Official colour palette

Primary brand: Deep Navy #123B5D (main brand/sidebar/primary text accents), Teal #087E8B (primary actions/interactive/selected), Aqua #42B7A5 (secondary highlights/decorative), Amber #E6A23C (important highlights/attention). Deep Navy and Teal dominant; Aqua supporting; Amber selective.

Light theme: bg #F4F7FA, surface #FFFFFF, alt surface #EDF3F7, primary text #172B3A, secondary #647789, border #DCE5EC, primary brand #123B5D, primary action #087E8B.

Dark theme: bg #101C29, surface #192B3B, alt #22384A, primary text #F2F6FA, secondary #A8B8C6, border #304458, primary brand accent #42B7A5, primary action #087E8B. Comfortable to read; not a simple inversion.

Semantic status tokens (reusable): Success/Resolved #16845B, Info/Under Review #2878C7, Awaiting Assignment #7256C1, In Progress #D97706, Awaiting Verification #C18A16, Rework Required #C44545, Rejected #64748B, Cancelled #7B8490, Overdue #B42318, Excellent #16845B, Good #42A66C, Fair #D6A12B, Poor #D97706, Critical #C44545. Status uses text (+ optional icon) and colour; never colour alone.

Colour usage: primary buttons Teal/Deep Navy; secondary neutral; destructive accessible red; cards theme surfaces; visible borders both themes; visible focus indicators.

## 6. Typography

Inter primary, sensible system fallback. Hero 30-36px desktop, section 20-24, card 15-18, body 14-16, secondary 12-14, metadata 12. Weights 400/500/600/700. No unnecessarily large text. Kannada/Hindi render correctly with fallbacks.

## 7. Component design system

Reusable: Primary/Secondary/Outline/Ghost/Destructive/Icon/Loading buttons (rounded, consistent heights, hover/pressed, visible focus, disabled). Cards (summary/info/dashboard/report/task/notification/empty; rounded, spacing, fine borders, subtle shadows, clear hierarchy). Forms (text/password/textarea/select/checkbox/radio/date/file upload presentation/search; labels, descriptions, required, validation styling, focus, disabled, responsive) — no business submission. Responsive table foundation (headings, row hover, sort indicators, search/filter/pagination presentation, empty/loading; no fabricated real records). Status badge (semantic colour, text, optional icon, light/dark, accessible). Dialogs/notifications (confirm/alert/success/error/warning/toast) — foundations only.

## 8. Application layouts

- Public: logo/name, nav, main, footer, responsive mobile nav, theme selector, language selector. Nav placeholders: Home, About Us, How It Works, Search Reports, Track Report, Community Map, Public Maintenance Calendar, Contact Us, Login, Register.
- Auth: Login, Registration, Forgot Password; consistent brand background/logo/typography.
- Dashboard shared: left collapsible sidebar, top nav, main content, consistent spacing. Sidebar expanded/collapsed, active state, role-specific structure. Top nav: logo/name where appropriate, search placeholder, language selector, theme selector, notification bell placeholder, user profile menu placeholder. Mobile: drawer, compact top bar, stacked content, responsive tables.
- Citizen nav: Overview, My Reports, Community Map, History, Feedback and Suggestions, Notifications, My Profile, Settings.
- Staff nav: Overview, My Assigned Tasks, My Responsibilities, My Work History, Personal Maintenance Calendar, Notifications, My Profile, Settings.
- Admin nav: Overview, Reports, Asset Registry, Maintenance and Assignments, Maintenance Calendar, Users, Analytics, Community Map, Feedback and Suggestions, History, Notifications, Settings.
No actual nav permissions or backend ops in Phase 1.

## 9. Homepage visual foundation

Sections: 1 Nav, 2 Hero, 3 Live Infrastructure Overview placeholder, 4 Community Infrastructure Map placeholder, 5 Recent Reports placeholder, 6 How It Works, 7 About KaryaDrishti, 8 FAQ, 9 Public Maintenance Calendar preview, 10 Feedback and Suggestions entry point, 11 Contact information placeholder, 12 Footer.

Hero: custom 3D city infrastructure illustration (roads, streetlights, parks, public facilities, buildings, subtle digital monitoring) — civic, not generic AI/tech. No random unrelated stock. If final artwork not supplied use clearly identified placeholder and report; do not claim final illustration complete. Hero contains project title, tagline, short introduction, prominent Report an Issue action, secondary Track Report action. Report an Issue is visual placeholder in this phase.

## 10. Dashboard visual foundation

Representative layouts using clearly labelled placeholder data (no fabricated figures that could be mistaken for real data).
- Citizen: Welcome, Summary cards, My Reports preview, Recent Activity, Community Map preview, Notifications preview, Quick Actions.
- Staff: Welcome, Summary cards, Work Availability control placeholder, Awaiting Acceptance section, Active Tasks section, My Responsibilities, Task Deadlines and Reminders, Recent Activity, Skills Summary, Notifications preview.
- Admin: Overview summary cards, Report analytics preview, Asset Registry summary, Maintenance overview, Staff availability overview, Recent Activity, Pending staff applications preview, Notifications preview.

## 11. Light and dark themes

Working theme foundation: light/dark, toggle, persistent localStorage, consistent across routes, correct contrast, theme-aware borders/shadows/states, avoid wrong-theme flash where practical. No account-level sync.

## 12. Multilingual foundation

English, Kannada, Hindi. English default, language selector, structured translation files, no unnecessary hardcoded interface text, correct Unicode, responsive labels. Lightweight translation library if needed (explained). Complete translations of all workflows later.

## 13. Animation and interaction

Framer Motion for subtle animation (page transitions, sidebar, cards, dialogs, dropdowns, button feedback, small loading). Smooth/restrained, respect reduced-motion, no delay to important actions, no animate-everything, no distracting backgrounds, avoid heavy mobile effects.

## 14. Accessibility and responsiveness

WCAG 2.1 AA principles: keyboard nav, visible focus, semantic HTML, proper labels, accessible dialogs, useful alt text, status text alongside colours, readable contrast, reduced-motion. Support desktop/laptop/tablet/Android/iPhone; avoid horizontal overflow.

## 15. Routing

Public: /, /about, /how-it-works, /search-reports, /track-report, /community-map, /maintenance-calendar, /contact, /privacy-policy, /terms. Auth: /login, /register, /forgot-password. Citizen: /citizen/dashboard,/reports,/map,/history,/feedback,/notifications,/profile,/settings. Staff: /staff/dashboard,/tasks,/responsibilities,/work-history,/calendar,/notifications,/profile,/settings. Admin: /admin/dashboard,/reports,/assets,/maintenance,/calendar,/users,/analytics,/map,/feedback,/history,/notifications,/settings. Useful 404. Temporary development-only route guards; do not pretend real auth/authorization exists.

## 16. Folder structure

Scalable feature-based structure (src/app, assets, components/ui/shared/navigation/feedback, features/*, hooks, lib, services, styles, types, utils, tests, i18n). No all code in App.tsx. Separate presentation/business logic/service layers.

## 17. Environment and configuration

.env.example, .gitignore, TS/Vite/Tailwind/test/lint config. Never add real credentials. Never expose Supabase service-role credentials.

## 18. Documentation

README.md, PROJECT_SPECIFICATION.md (full spec preserved), DEVELOPMENT_PROGRESS.md, DATABASE_DESIGN.md (planned, not implemented).

## 19. Testing and verification

Install deps, run dev server, run production build, run TS checks, run tests, check routes, test theme toggle/persistence, check nav layouts, check desktop/mobile, check console errors, broken assets, accessibility basics. Only report tests actually executed.

## 20. Strict phase boundaries (NOT in Phase 1)

Supabase DB schema; real authentication; registration workflows; forgot password operation; role approval; user profile DB operations; report submission; Asset Registry operations; assignment workflows; group assignment; maintenance operations; verification; history retention processing; notifications backend; analytics calculations; scheduled jobs.

## 21. Final report

Report structure, dependencies/versions, design system, exact colour tokens, components, layouts/routes, theme tested, multilingual status, responsive results, build result, TS/test results, missing assets, outstanding issues, any deviation. Do not start Phase 2. Wait for owner review/approval.
