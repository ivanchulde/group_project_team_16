# Data Model — RFID 911 Access Management

## Database decision

**Selected:** PostgreSQL (serverless) through the **Neon integration in the Vercel Marketplace**.

> Vercel Postgres is no longer offered for new projects; existing databases were migrated to Neon in December 2024. New projects install a Postgres integration from the Vercel Marketplace (Neon, Supabase, Prisma Postgres, etc.). Neon is the closest replacement and injects the connection variables into the Vercel project automatically.

Why this choice:

- Standard PostgreSQL: UUIDs, enums, partial indexes, triggers, `timestamptz`, and case-insensitive `citext`.
- Serverless driver (`@neondatabase/serverless`) works with Vercel Functions without managing a database server.
- Connection strings are injected as environment variables by the Vercel integration — no secrets in the repo.
- Free/low-cost tier is enough for a simulated ECU 911 dataset (personnel, cards, logs, door locations).

Application-facing variable: `DATABASE_URL` (or the exact name injected by the installed integration).

## Core entities

| Entity | Table | Purpose | Key fields |
| --- | --- | --- | --- |
| Staff user | `staff_users` | Administrator / security staff that signs in and manages the system | `id`, `email` (unique), `full_name`, `password_hash`, `role`, `is_active` |
| Employee | `employees` | ECU 911 personnel whose access is managed | `id`, `employee_number` (unique), `full_name`, `department`, `area_id` (FK), `access_scope` (`area`/`all`), `email`, `is_active` |
| Area | `areas` | Zona ECU 911: Operaciones, Tecnología y Soporte, Administrativo, Instituciones Externas | `id`, `code` (unique), `name`, `is_active` |
| RFID card | `rfid_cards` | Physical credential presented at a reader | `id`, `card_uid` (unique), `status`, `issued_at`, `deactivated_at` |
| Card assignment | `card_assignments` | History of which employee held which card | `id`, `card_id` (FK), `employee_id` (FK), `assigned_at`, `unassigned_at` |
| Facility | `facilities` | Location/site that groups doors | `id`, `code` (unique), `name`, `address`, `is_active` |
| Door | `doors` | Access point inside a facility, belonging to one area | `id`, `facility_id` (FK), `area_id` (FK), `code` (unique), `name`, `location_description`, `is_active` |
| Access record | `access_records` | Immutable log of an accepted or rejected scan | `id`, `event_uid` (unique), `card_id`, `employee_id`, `door_id`, `facility_id`, snapshots, `outcome`, `rejection_reason`, `occurred_at`, `received_at` |

## Relationships

- `staff_users` **1:N** `access_records` — a staff member may record a manual scan (`recorded_by`, optional).
- `areas` **1:N** `doors` — each ECU 911 area has its own numbered doors (1–4).
- `areas` **1:N** `employees` — each employee belongs to one area (nullable only for the master user).
- `facilities` **1:N** `doors` — a facility contains many doors; a door belongs to one facility.
- `employees` **N:M** `rfid_cards` through `card_assignments` — the assignment table preserves the full history.
- `doors` **1:N** `access_records` — each log points to the door where the scan happened.
- `rfid_cards` **1:N** `access_records` — each log may identify the card that was presented.
- `employees` **1:N** `access_records` — each log may identify the employee linked to that card.
- `facilities` **1:N** `access_records` — used for filtering logs by location.

### Cardinality rules (MVP policy)

- One **active** assignment per card (`unassigned_at IS NULL`).
- One **active** card per employee (`unassigned_at IS NULL`).
- Deactivation is logical (`is_active = false`, `deactivated_at`, `status = 'inactive'`), never a physical `DELETE`.
- Access records are **immutable**: inserts only. A trigger blocks `UPDATE`/`DELETE` from the application.
- Each access record stores **snapshots** of card UID, employee name, door code, and facility name so history survives later deactivations or renames.
- `event_uid` makes scan submission idempotent when the reader provides a stable event identifier.
- All timestamps are `timestamptz` (stored UTC, displayed in the configured time zone).

### Access rules (ECU 911 areas)

- **Areas (live RRHH dataset):** `Direccion Zonal de Operaciones`, `Direccion Zonal de Tecnologia y Soporte`, `Administrativo`, `Instituciones Externas`.
- Each area has **four numbered doors** (`DOOR-RRHH-OPE-01` … `DOOR-RRHH-EXT-04`), 16 in total.
- An employee with `access_scope = 'area'` may only open doors where `employees.area_id = doors.area_id`.
- Employees in **Direccion Zonal de Tecnologia y Soporte** have `access_scope = 'all'` and can open every door.
- A scan is accepted only when the employee is active, has an active assigned card, the door and area are active, and the scope rule passes; otherwise it is logged as rejected (including the `area_denied` reason).
- These rules are implemented by the `can_access(employee_id, door_id)` function and exposed in the `v_access_matrix` view.

## ER diagram

```mermaid
erDiagram
    STAFF_USERS ||--o{ ACCESS_RECORDS : "records (optional)"
    AREAS       ||--|{ DOORS            : contains
    AREAS       ||--o{ EMPLOYEES        : "assigned to"
    FACILITIES  ||--|{ DOORS            : contains
    FACILITIES  ||--o{ ACCESS_RECORDS   : "location snapshot"
    DOORS       ||--o{ ACCESS_RECORDS   : "scan at"
    RFID_CARDS  ||--o{ ACCESS_RECORDS   : "presented as"
    EMPLOYEES   ||--o{ ACCESS_RECORDS   : "identified by"
    EMPLOYEES   ||--o{ CARD_ASSIGNMENTS : holds
    RFID_CARDS  ||--o{ CARD_ASSIGNMENTS : "assigned via"

    STAFF_USERS {
        uuid id PK
        citext email UK
        text full_name
        text password_hash
        user_role role
        boolean is_active
        timestamptz created_at
    }
    EMPLOYEES {
        uuid id PK
        text employee_number UK
        text full_name
        text department
        uuid area_id FK
        access_scope access_scope
        citext email UK
        boolean is_active
        timestamptz deactivated_at
    }
    AREAS {
        uuid id PK
        text code UK
        text name
        boolean is_active
    }
    RFID_CARDS {
        uuid id PK
        text card_uid UK
        card_status status
        timestamptz issued_at
        timestamptz deactivated_at
    }
    CARD_ASSIGNMENTS {
        uuid id PK
        uuid card_id FK
        uuid employee_id FK
        timestamptz assigned_at
        timestamptz unassigned_at
    }
    FACILITIES {
        uuid id PK
        text code UK
        text name
        text address
        boolean is_active
    }
    DOORS {
        uuid id PK
        uuid facility_id FK
        uuid area_id FK
        text code UK
        text name
        text location_description
        boolean is_active
    }
    ACCESS_RECORDS {
        bigint id PK
        text event_uid UK
        uuid card_id FK
        uuid employee_id FK
        uuid door_id FK
        uuid facility_id FK
        text card_uid_snapshot
        text employee_name_snapshot
        text door_code_snapshot
        text facility_name_snapshot
        access_outcome outcome
        rejection_reason reason
        timestamptz occurred_at
        timestamptz received_at
    }
```

## SQL files

- [`db/schema.sql`](../db/schema.sql) — tables, enums, constraints, indexes, and the immutability trigger.
- [`db/seed.sql`](../db/seed.sql) — simulated ECU 911 data: facilities, doors, personnel, cards, assignments, and access logs.

## How to apply

1. In the Vercel project: **Storage / Marketplace → Neon (Postgres) → Add integration**, then select this project.
2. Copy the injected `DATABASE_URL` into your local `.env.local` (never commit it).
3. Run the schema and seed from the Neon SQL editor, or locally:

   ```bash
   psql "$DATABASE_URL" -f db/schema.sql
   psql "$DATABASE_URL" -f db/seed.sql
   ```

4. For the app, use the Neon serverless driver or a pooled connection string from the Vercel-injected variables.

## Relation to the course specification

This model implements the entities listed in `specs/001-rfid-access-management/spec.md` (Administrator/Staff User, Employee, RFID Card, Facility, Door, Access Record) and adds `card_assignments` to satisfy FR-005 (controlled assignment) and FR-009 (preserved history). The `access_records` snapshots satisfy FR-009 and FR-010, and `event_uid` covers the duplicate-event edge case.
