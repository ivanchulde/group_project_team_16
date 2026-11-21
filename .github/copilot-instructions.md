# GitHub Copilot custom instructions — RFID 911 Access Management

## Project overview

Next.js application for ECU 911 administrators to manage employees, RFID cards,
facilities, doors and immutable access records. The team is WDD 430 Team 16.
UI copy is in Spanish; code, comments and identifiers are in English.

## Tech stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript.
- **Styling:** Tailwind CSS 4. Design tokens live in `app/globals.css` and are
  exposed through `@theme`. Use the semantic tokens (`bg-primary`, `text-muted`,
  `ring-border`, etc.), never raw hex values in components.
- **Institutional palette:** ECU 911 red `#E12921`, institutional gray `#858585`,
  white. `--primary` maps to the red, `--accent` to a light gray for dark surfaces.
- **Database:** PostgreSQL on Neon through the Vercel Marketplace integration.
  Driver: `@neondatabase/serverless`. No ORM.
- **Connection:** read `DATABASE_URL` (or `POSTGRES_URL`) from the environment.
  Never hardcode or log connection strings. `.env.local` is gitignored.

## Repository layout

- `app/page.tsx` — landing page (ECU 911 logo, modules, access rules).
- `app/components/` — shared UI (`Header`, `Footer`, `LogoMark` today;
  `PageHeader`, `DataTable`, `SearchFilterBar`, `StatusBadge`, etc. planned).
- `app/<route>/page.tsx` — planned MVP routes; see `docs/architecture.md`.
- `db/schema.sql` — schema, enums, `can_access()` and `v_access_matrix`.
- `db/seed*.sql` — seed data. The live dataset is the RRHH dataset
  (`db/seed_rrhh.sql`, `db/seed_rrhh_infrastructure.sql`,
  `db/seed_externos_logs.sql`); `db/seed.sql` is the older demo seed.
- `docs/data-model.md` — entities, relationships and access rules.
- `docs/architecture.md` — MVP routes, component hierarchy, Week 04 priorities.
- `specs/001-rfid-access-management/spec.md` — user stories, FRs and API contract.

## Conventions

- Server Components by default. Add `'use client'` only for interactivity
  (e.g. nav active state with `usePathname`, forms, dialogs).
- Shared TypeScript types belong in `lib/types.ts`; database queries in
  `lib/db.ts`. Define these before feature pages fetch data.
- Keep component names PascalCase and file names matching the default export.
- Use the route list in `docs/architecture.md`; do not invent new routes.
- Prefer logical deactivation (`is_active = false`, `deactivated_at`) over
  physical `DELETE`. `access_records` are immutable — a trigger rejects
  `UPDATE`/`DELETE`; scans are inserts only and use `event_uid` for idempotency.
- API endpoints follow `/api/v1/...` as defined in the spec. Return explicit
  validation, authorization, conflict and not-found responses; never `any`.

## Data model and access rules

Core entities: `staff_users`, `employees`, `areas`, `rfid_cards`,
`card_assignments`, `facilities`, `doors`, `access_records`.

- One active card assignment per card and per employee
  (`unassigned_at IS NULL`).
- `employees.access_scope = 'area'`: the person may only open doors where
  `employees.area_id = doors.area_id`.
- `access_scope = 'all'`: personnel in Dirección Zonal de Tecnología y Soporte
  can open every door.
- A scan is accepted only when employee, card, door and area are active and
  the scope rule passes. Otherwise log a rejection with a reason such as
  `area_denied`. Use `can_access(employee_id, door_id)` for the decision.

## Useful commands

```bash
npm run dev          # http://localhost:3000
npm run build
npm run lint
npm run db:schema    # apply db/schema.sql
npm run db:seed      # apply db/seed.sql (demo seed)
```

## Do not

- Use `any`, inline colors outside the token system, or hardcode secrets.
- Modify `access_records` after insert, or physically delete referenced data.
- Change the live dataset destructively without explicit approval.
