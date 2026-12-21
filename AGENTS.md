# AGENTS.md — CommonGround

Always read `docs/project_plan.md` before making architecture, database, or feature decisions.

## Tech Stack
- React + Vite + JavaScript (JSX, no TypeScript unless requested)
- Tailwind CSS v4 (`@tailwindcss/vite` + `@import "tailwindcss";`)
- React Router (`import { ... } from "react-router"`)
- Framer Motion, Recharts, Lucide React, Leaflet + React-Leaflet + OpenStreetMap
- Supabase (Auth, PostgreSQL + RLS, Storage, Realtime)

## Folder Rules
- Reusable UI & layout components: `src/components/`
- Page views (9 core + Admin): `src/pages/`
- Supabase API calls: `src/services/`
- Supabase client setup: `src/lib/supabase.js`
- Pure rule-based logic (Priority Engine, Smart Matching, Duplicate Detection): `src/utils/`
- SQL schemas & RLS policies: `supabase/migrations/`

## Engineering Rules
1. Never install unnecessary dependencies without asking.
2. Never commit secrets or put `service_role` keys in frontend code.
3. Never trust frontend role checks alone — pair UI guards with Supabase RLS.
4. Do not overwrite existing working functionality without checking `git diff` first.
5. Run `npm run build` after changes to confirm there are no syntax or bundling errors.
6. Update checkboxes in `docs/project_plan.md` only when a milestone item is verified working.