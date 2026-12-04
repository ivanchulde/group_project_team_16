<p align="center">
  <img src="public/logo.png" alt="RFID 911 — Access Management" width="240" />
</p>

<h1 align="center">RFID 911 — Access Management</h1>

<p align="center">
  A centralized web application for managing employees, RFID credentials,
  facilities, doors and a traceable history of access events.
</p>

<p align="center">
  <a href="https://group-project-team-16.vercel.app"><strong>Live product demo</strong></a>
  ·
  <a href="specs/001-rfid-access-management/spec.md">Feature specification</a>
  ·
  <a href="docs/architecture.md">Architecture notes</a>
</p>

---

## Table of contents

- [Product description](#product-description)
- [Product demo](#product-demo)
- [Team members](#team-members)
- [Tech stack](#tech-stack)
- [Features](#features)
- [Application routes](#application-routes)
- [Getting started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment variables](#environment-variables)
  - [Database setup](#database-setup)
  - [Run locally](#run-locally)
  - [First administrator](#first-administrator)
  - [Useful commands](#useful-commands)
- [Deployment](#deployment)
  - [Deploy to Vercel](#deploy-to-vercel)
  - [Production database](#production-database)
  - [Production checklist](#production-checklist)
- [API documentation](#api-documentation)
  - [Conventions](#conventions)
  - [Authentication endpoints](#authentication-endpoints)
  - [Employee endpoints](#employee-endpoints)
  - [RFID card endpoints](#rfid-card-endpoints)
  - [Facility endpoints](#facility-endpoints)
  - [Door endpoints](#door-endpoints)
  - [Access-record endpoints](#access-record-endpoints)
  - [Health endpoint](#health-endpoint)
  - [Error responses](#error-responses)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [Known issues and opportunities](#known-issues-and-opportunities)
- [Academic context](#academic-context)

---

## Product description

RFID 911 is an access-management platform built around the operational needs of a
security control center. It replaces fragmented or manual tracking with one place to
maintain people, credentials and access points, and to review a searchable, immutable
history of access activity.

The application is aimed at facility and security administrators who need to answer
questions such as:

- Which employee is currently assigned to a given RFID card?
- Which doors belong to a facility or area?
- Who scanned a card at a specific door, when, and was access accepted or rejected?
- Why was an access attempt rejected (unknown card, inactive employee, wrong area, …)?

Access events are append-only: employees, cards, facilities and doors are deactivated or
archived instead of being physically deleted, so historical records remain readable
through stored snapshots of names, UIDs and door codes.

## Product demo

**Live deployment:** <https://group-project-team-16.vercel.app>

Suggested walkthrough for reviewers:

1. **Authenticate** — sign in with a provisioned administrator account. If the deployment
   has no administrator yet, open `/signup` to create the first one.
2. **Dashboard** — review the KPI charts for active employees, doors and recent access
   outcomes.
3. **Employees** — search and filter the employee list, create an employee, edit their
   area/access scope, and deactivate them.
4. **RFID cards** — register a card, assign it to an active employee, reassign it, or
   deactivate it.
5. **Facilities and doors** — create a facility and a door, then filter doors by facility,
   area or status.
6. **Access records** — filter the immutable event history by outcome, facility or door,
   paginate the results, and open an event to inspect its snapshots.

Design artifacts are available in [`public/design-system.png`](public/design-system.png)
and the database model in [`public/data-model.png`](public/data-model.png).

## Team members

| Name | GitHub |
| --- | --- |
| Jose David Vega Varela | — |
| Luis Ivan Chulde Bonilla | [@ivanchulde](https://github.com/ivanchulde) |
| Josue Quinones Sigala | [@Jose1905](https://github.com/Jose1905) |
| Peter Msamba | — |

WDD 430 · Team 16 · Web Application Development

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16.4.5](https://nextjs.org) (App Router, Turbopack, Cache Components) |
| UI | [React 19](https://react.dev) + [Tailwind CSS v4](https://tailwindcss.com) |
| Language | [TypeScript 5](https://www.typescriptlang.org) |
| Database | [Neon](https://neon.tech) serverless PostgreSQL via `@neondatabase/serverless` |
| Charts | [Recharts](https://recharts.org) |
| Auth | Signed HTTP-only session cookies backed by `staff_sessions` rows |
| Deployment | [Vercel](https://vercel.com) |

## Features

- **First-run administrator sign-up** with field validation and a concurrency-safe
  bootstrap (only one initial administrator can be created).
- **Session authentication** using signed, HTTP-only cookies and revocable database
  sessions (7-day expiry).
- **Dashboard KPIs** for active employees/doors and recent accepted versus rejected
  access activity.
- **Employee management**: search, active-status filter, pagination, create, edit and
  logical deactivation (releases the current card assignment).
- **RFID card management**: registration, assignment/reassignment, UID updates,
  deactivation and assignment history.
- **Facility and door management**: create, edit, filter and deactivate, with doors tied
  to a facility and an optional area.
- **Access records**: read-only, filterable and paginated history with immutable
  snapshots of the employee, card, door and facility at the time of the event.
- **Route protection**: `proxy.ts` performs an optimistic cookie check for page/API
  navigation, while every page and API route repeats an authoritative session check
  against the database.

## Application routes

| Route | Description |
| --- | --- |
| `/` | Dashboard with KPIs and recent access activity (protected) |
| `/login` | Administrator / security staff sign-in |
| `/signup` | First administrator creation; closed once an administrator exists |
| `/employees` | Searchable, filterable, paginated employee list + creation form |
| `/employees/[id]` | Employee detail, edit and deactivation |
| `/cards` | RFID card list with status and current assignment |
| `/cards/[id]` | Card detail, assignment history, reassignment and deactivation |
| `/facilities` | Facility list and creation |
| `/facilities/[id]` | Facility detail, edit, deactivation and its doors |
| `/doors` | Door list filtered by facility, area and status |
| `/doors/[id]` | Door detail, edit and deactivation |
| `/access-records` | Filterable, paginated access-event history |
| `/access-records/[id]` | Immutable access-event detail with snapshots |

## Getting started

### Prerequisites

- **Node.js 20+** and **npm**
- A **PostgreSQL** database. The project is configured for [Neon](https://neon.tech),
  but any PostgreSQL instance supported by `@neondatabase/serverless` works.

### Installation

```bash
git clone https://github.com/ivanchulde/group_project_team_16.git
cd group_project_team_16
npm install
```

### Environment variables

Create a local `.env.local` file (it is ignored by Git) from the template:

```bash
cp .env.example .env.local
```

Then fill in:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Pooled PostgreSQL connection string used by the app and DB scripts. `POSTGRES_URL` is accepted as a fallback. |
| `AUTH_SECRET` | Recommended | Secret used to sign session tokens. Use a long random value. If omitted, the app falls back to `DATABASE_URL`. |

`scripts/apply-sql.mjs`, `scripts/check-db.mjs` and `scripts/backup-db.mjs` read their
connection string from `.env.local`, so keep the database URL there when running the
database commands locally.

Generate a secret with Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Database setup

Apply the schema first, then seed the dataset. The scripts are re-runnable.

```bash
npm run db:schema          # tables, enums, functions and triggers
npm run db:seed            # base facilities, doors, employees, cards and access records
npm run db:seed:rrhh       # HR employee dataset
npm run db:seed:infra      # facilities, doors, cards and assignments for the HR staff
npm run db:seed:logs       # external staff + sample access logs
```

`npm run db:reset` clears the demo data while preserving the administrator account. It is
**destructive** and is intended to be run before re-seeding a demo environment.

Verify the loaded dataset:

```bash
node scripts/check-db.mjs
```

Create a JSON backup of all tables before destructive operations:

```bash
node scripts/backup-db.mjs
```

### Run locally

```bash
npm run dev
```

Open <http://localhost:3000>. The app redirects unauthenticated visitors to `/login`.

### First administrator

The base seed inserts a placeholder administrator. Open `/signup` and submit a valid
name, email and password (minimum 8 characters):

- If the placeholder account still exists, it is claimed: its email, name and password
  are replaced and it becomes the active administrator.
- If an administrator is already configured, public sign-up is rejected with `403`/`409`.
- Concurrent first-run requests are serialized with a PostgreSQL advisory lock, so only
  one administrator can be created.

### Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server with Turbopack |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run db:schema` | Apply `db/schema.sql` |
| `npm run db:seed` | Apply the base demo seed |
| `npm run db:seed:rrhh` | Import the HR employee dataset |
| `npm run db:seed:infra` | Import facilities, doors, cards and assignments |
| `npm run db:seed:logs` | Import external staff and sample access logs |
| `npm run db:reset` | Clear demo data while preserving staff accounts |
| `node scripts/check-db.mjs` | Print row counts and outcome totals |
| `node scripts/backup-db.mjs` | Write a JSON backup of all tables |

## Deployment

### Deploy to Vercel

The repository is linked to the Vercel project `group-project-team-16`, and the current
demo is deployed at <https://group-project-team-16.vercel.app>.

For a fresh deployment:

1. Push the branch to GitHub.
2. Import the repository at <https://vercel.com/new>.
3. Keep the detected framework preset **Next.js** and the default build command
   (`npm run build`).
4. Add the environment variables below for the **Production** (and optionally
   **Preview**) environments:
   - `DATABASE_URL` — pooled Neon connection string.
   - `AUTH_SECRET` — long random signing secret.
5. Deploy. No custom server or extra runtime configuration is required.

> **Deployment permissions:** Vercel only builds a commit when the commit author is a
> member of the Vercel team that owns the project. If a merge commit is authored by
> someone outside the team, the deployment is blocked with
> `DEPLOYMENT_BLOCKED / TEAM_ACCESS_REQUIRED`. In that case, either invite the author to
> the Vercel team or create a follow-up commit (for example, documentation) with a
> team member as the author and deploy from that commit.

### Production database

Before the first production use, apply the schema and seeds to the production database:

```bash
# Point DATABASE_URL at the production database (use a direct/unpooled URL if available)
npm run db:schema
npm run db:seed
npm run db:seed:rrhh
npm run db:seed:infra
npm run db:seed:logs
```

Alternatively, run the SQL files in `db/` from the Neon SQL editor. Then open `/signup` on
the deployment to create the real administrator account.

### Production checklist

- [ ] `DATABASE_URL` and `AUTH_SECRET` are set in Vercel (not committed to Git).
- [ ] The schema and seeds have been applied to the production database.
- [ ] The placeholder administrator has been replaced through `/signup`.
- [ ] `npm run lint` and `npm run build` pass.
- [ ] A real administrator can sign in and reach every protected page.
- [ ] Recorded access events cannot be edited or deleted through the UI or API.

## API documentation

All endpoints live under `/api/v1`. Requests and responses use JSON.

### Conventions

- **Authentication:** protected endpoints require the `rfid911_session` HTTP-only cookie
  set by sign-up or sign-in.
- **Authorization:** all authenticated staff currently share the same permissions; see
  [Known issues](#known-issues-and-opportunities).
- **Deletion:** every `DELETE` is a logical deactivation/archive, never a physical
  delete.
- **Access records:** read-only. They cannot be updated or deleted through the API; a
  database trigger enforces immutability.
- **Pagination:** endpoints that paginate return
  `{ items, total, page, pageSize, totalPages }`.
- **Errors:** failures return `{ "error": "message", "fieldErrors"?: { … } }`.

### Authentication endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | Public | Create the first administrator; sets the session cookie. |
| `POST` | `/api/v1/auth/login` | Public | Authenticate and set the session cookie. |
| `POST` | `/api/v1/auth/logout` | Public | Clear the current session. |
| `GET` | `/api/v1/auth/me` | Session | Return the current user or `401`. |

**Sign-up body**

```json
{
  "fullName": "Ana Pérez",
  "email": "ana@example.com",
  "password": "at-least-8-characters"
}
```

Responses: `201 { "ok": true }` · `400` field errors · `403`/`409` when an administrator
already exists.

**Login body**

```json
{ "email": "ana@example.com", "password": "at-least-8-characters" }
```

Responses: `200 { "ok": true, "user": { … } }` · `401` invalid credentials.

**Current user**

```json
{
  "user": {
    "id": "uuid",
    "fullName": "Ana Pérez",
    "email": "ana@example.com",
    "role": "admin"
  }
}
```

### Employee endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/employees` | List/search employees with pagination. |
| `POST` | `/api/v1/employees` | Create an employee. |
| `GET` | `/api/v1/employees/{employeeId}` | Retrieve an employee. |
| `PATCH` | `/api/v1/employees/{employeeId}` | Update employee fields. |
| `DELETE` | `/api/v1/employees/{employeeId}` | Deactivate the employee and release their card. |

**Query parameters — `GET /api/v1/employees`**

| Parameter | Values | Description |
| --- | --- | --- |
| `q` | text | Search by name, employee number, email, department or job title. |
| `active` | `true` \| `false` | Filter by active status. |
| `page` | integer ≥ 1 | Page number (default `1`). |
| `pageSize` | 1–200 | Page size (default `25`). |

**Create body**

```json
{
  "employeeNumber": "EMP-001",
  "fullName": "Ana Pérez",
  "jobTitle": "Security Analyst",
  "department": "Operations",
  "areaId": "uuid-or-null",
  "accessScope": "area",
  "email": "ana@example.com"
}
```

`employeeNumber` and `fullName` are required. `accessScope` is `"area"` (default) or
`"all"`. `PATCH` accepts any subset of the same fields. Duplicate employee numbers or
emails return `409`.

### RFID card endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/cards` | List cards with their current assignment. |
| `POST` | `/api/v1/cards` | Register a card and optionally assign it to an employee. |
| `GET` | `/api/v1/cards/{cardId}` | Retrieve a card and its assignment history. |
| `PATCH` | `/api/v1/cards/{cardId}` | Update the UID and/or assignment. |
| `DELETE` | `/api/v1/cards/{cardId}` | Deactivate the card. |

**Create body**

```json
{ "cardUid": "RFID-000123", "employeeId": "uuid-or-null" }
```

**Update body** — one or both fields:

```json
{ "cardUid": "RFID-000124", "employeeId": null }
```

`employeeId: null` removes the current assignment. A card can have only one active
assignment, and an employee can hold only one active card; conflicts return `409`.

### Facility endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/facilities` | List all facilities. |
| `POST` | `/api/v1/facilities` | Create a facility. |
| `GET` | `/api/v1/facilities/{facilityId}` | Retrieve a facility and its doors. |
| `PATCH` | `/api/v1/facilities/{facilityId}` | Update a facility. |
| `DELETE` | `/api/v1/facilities/{facilityId}` | Deactivate a facility. |

**Create / update body**

```json
{ "code": "FAC-QTO-01", "name": "Quito Central", "address": "Av. Amazonas N34-451" }
```

`code` and `name` are required; `address` is optional.

### Door endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/doors` | List doors with optional filters. |
| `POST` | `/api/v1/doors` | Create a door under a facility. |
| `GET` | `/api/v1/doors/{doorId}` | Retrieve a door. |
| `PATCH` | `/api/v1/doors/{doorId}` | Update a door. |
| `DELETE` | `/api/v1/doors/{doorId}` | Deactivate a door. |

**Query parameters — `GET /api/v1/doors`**

| Parameter | Description |
| --- | --- |
| `facility` | Facility UUID |
| `area` | Area UUID |
| `active` | `true` or `false` |

**Create / update body**

```json
{
  "code": "DOOR-QTO-MAIN",
  "name": "Main Entrance",
  "facilityId": "facility-uuid",
  "areaId": "area-uuid-or-null",
  "locationDescription": "Ground floor, main lobby"
}
```

`code`, `name` and `facilityId` are required. The facility and area must exist.

### Access-record endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/access-records` | Filter and paginate the immutable access history. |
| `GET` | `/api/v1/access-records/{recordId}` | Retrieve one access record. |

**Query parameters — `GET /api/v1/access-records`**

| Parameter | Values | Description |
| --- | --- | --- |
| `outcome` | `accepted` \| `rejected` | Filter by outcome. |
| `employee` | UUID | Filter by employee. |
| `card` | UUID | Filter by RFID card. |
| `facility` | UUID | Filter by facility. |
| `door` | UUID | Filter by door. |
| `from` | ISO date/time | Include events at or after this instant. |
| `to` | ISO date/time | Include events at or before this instant. |
| `page` | integer ≥ 1 | Page number (default `1`). |
| `pageSize` | 1–100 | Page size (default `25`). |

The response contains immutable snapshots (`employeeNameSnapshot`, `cardUidSnapshot`,
`doorCodeSnapshot`, `facilityNameSnapshot`) so records stay readable after the related
entities are deactivated. Invalid `outcome` or date values return `400`.

### Health endpoint

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | Check database connectivity and return dataset counts. |

```json
{ "ok": true, "data": { "areas": 4, "doors": 16, "employees": 116, "accessRecords": 200 } }
```

Returns `503 { "ok": false, "error": "Database unavailable" }` when the database cannot
be reached.

### Error responses

| Status | Meaning |
| --- | --- |
| `400` | Invalid JSON, validation failure or malformed identifier |
| `401` | Missing, invalid or expired session |
| `403` | Action not allowed (for example, sign-up after an admin exists) |
| `404` | Resource not found |
| `409` | Conflict (duplicate identifier, inactive entity, one-card/one-employee rule) |
| `503` | Database unavailable (health endpoint) |

## Project structure

```text
.
├── app/
│   ├── api/v1/            # REST route handlers
│   ├── access-records/    # Access history pages
│   ├── cards/             # RFID card pages
│   ├── components/        # Shared UI, forms and charts
│   ├── doors/             # Door pages
│   ├── employees/         # Employee pages
│   ├── facilities/        # Facility pages
│   ├── login/             # Sign-in page
│   ├── signup/            # First-admin page
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Dashboard
├── db/                    # Schema, seeds, reset and demo data
├── docs/                  # Architecture, data model and design notes
├── lib/                   # Auth, database access, HTTP helpers and types
├── public/                # Logo and design/data-model artifacts
├── scripts/               # SQL runner, DB check and backup utilities
├── specs/                 # Feature specification
├── proxy.ts               # Next.js 16 route protection
└── next.config.ts
```

## Documentation

- [Feature specification](specs/001-rfid-access-management/spec.md)
- [Architecture](docs/architecture.md)
- [Data model](docs/data-model.md)
- [Design notes](docs/design.md)
- [Week 04 issue breakdown](docs/week04-issues.md)

## Known issues and opportunities

### Known issues

1. **Role-based authorization is not enforced yet.** `admin` and `security_staff` are
   defined, but every authenticated user can currently create, update and deactivate
   records. The intended model is for `security_staff` to have read-only access.
2. **`POST /api/v1/access-events` is not implemented.** The specification lists a P1
   endpoint for trusted readers to submit scans. Today access records are read-only and
   are populated by the seed scripts, even though the database already provides the
   `can_access()` helper.
3. **Timezone handling is not configurable.** Access timestamps are rendered with the
   `es-EC` locale while the recent-activity chart uses UTC. Facility-level timezone
   configuration (FR-012) is still pending.
4. **Employee filtering/pagination happens in memory.** `GET /api/v1/employees` loads all
   employees and then filters/slices them. This is fine for the demo dataset but should
   move into SQL for larger deployments.
5. **Not every API filter is exposed in the UI.** The access-record API supports
   employee, card and date-range filters, but the page currently exposes outcome,
   facility and door only.
6. **No automated test suite.** Verification currently relies on `npm run lint`,
   `npm run build` and manual smoke tests.
7. **The seed administrator starts with a placeholder password hash.** It must be claimed
   through `/signup` (or replaced) before a real deployment.
8. **`AUTH_SECRET` falls back to `DATABASE_URL`** when unset. This works for local
   development but production deployments should always set a dedicated secret.
9. **`getTotalActiveEmployees` has a misleading name.** It returns per-area KPI rows
   rather than a single employee count.

### Opportunities

- Implement the access-event ingestion endpoint using `can_access()` and log accepted and
  rejected outcomes, including `area_denied`.
- Add role-based authorization and an administrator-only staff management screen.
- Move employee search/filtering/pagination into SQL.
- Add date-range and employee/card filters to the access-record UI.
- Add per-facility timezones and consistent formatting.
- Add CSV/HR import, audit exports and scheduled reports.
- Add unit/integration tests and a CI workflow (lint, type-check, build).
- Add structured logging and monitoring for authentication and access-event ingestion.

## Academic context

This project was built for **WDD 430 — Web Application Development**, Team 16. It is an
academic project; the demo dataset is simulated and should be replaced with real
organizational data and production credentials before any operational use.
