# Component Architecture — RFID 911 Access Management

This document captures the Week 3 architecture decisions: the MVP routes, the reusable
component hierarchy, and the pages/components prioritized for Week 04 implementation.
It is based on the user stories and API contract in
`specs/001-rfid-access-management/spec.md` and the existing navigation in
`app/components/Header.tsx` / `app/components/Footer.tsx`.

## MVP pages / routes

Priority `P1` = planned for the first functional release (Week 04 focus).
Priority `P2` = planned later in the project, after the P1 flows are working.

| Route | Purpose | Priority | Source |
| --- | --- | --- | --- |
| `/` | Dashboard: KPI cards (active employees, active cards, doors, today's accepted/rejected scans) and recent access activity | P1 | User story 5 |
| `/login` | Administrator / security staff sign-in | P1 | FR-001, FR-002, story 1 |
| `/signup` | Initial administrator account creation; restricted once an admin exists | P1 | FR-001, story 1 |
| `/employees` | Searchable, paginated employee list with active-status filter | P1 | Story 2, FR-003 |
| `/employees/[id]` | Employee detail, edit, deactivate, and currently assigned card | P1 | Story 2, FR-003, FR-005 |
| `/cards` | RFID card list with status and assigned employee | P1 | Story 3, FR-003 |
| `/cards/[id]` | Card detail, assignment history, edit, deactivate | P1 | Story 3, FR-005 |
| `/facilities` | Facility list | P2 | Story 4, FR-003 |
| `/facilities/[id]` | Facility detail and the doors it contains | P2 | Story 4 |
| `/doors` | Door list, filterable by facility, area, and status | P1 | Story 4, FR-003 |
| `/doors/[id]` | Door detail and recent scans at that door | P2 | Story 4, story 5 |
| `/access-records` | Searchable, filterable, paginated access-event history | P1 | Story 5, FR-008 |
| `/access-records/[id]` | Immutable access-event detail (snapshots of card, employee, door, facility) | P1 | FR-008, FR-010 |

**Notes**

- Only `app/page.tsx` (`/`) exists today; the other routes are planned, not yet implemented.
  The links are already present in the header and footer navigation.
- `areas` exists in the data model (`docs/data-model.md`) and is used to scope door access.
  It is exposed inside the door UI rather than as a separate MVP route. A dedicated
  `/areas` administration page can be added later if the team needs it.
- All pages except `/login` and `/signup` are protected and require an authenticated,
  authorized user (FR-002).

## Reusable components

| Component | Location | Responsibility | Status |
| --- | --- | --- | --- |
| `Header` | `app/components/Header.tsx` | Logo, primary navigation, active-link state, sign-in/menu, responsive mobile nav | Exists |
| `Footer` | `app/components/Footer.tsx` | Platform/access-control links, team members, sign-in CTA | Exists |
| `LogoMark` | `app/components/LogoMark.tsx` | Shared brand mark used by header and footer | Exists |
| `NavLinks` | `app/components/` (extract from `Header`) | Client-side nav list using `usePathname()` for active styles | To extract in Week 04 |
| `PageHeader` | `app/components/` | Consistent page title, description, and action buttons | Planned |
| `SearchFilterBar` | `app/components/` | Search box + filters (status, date range, outcome, facility) + clear action | Planned |
| `DataTable` | `app/components/` | Generic paginated table with empty/loading states and typed columns | Planned |
| `Pagination` | `app/components/` | Shared pagination controls | Planned |
| `StatusBadge` | `app/components/` | Active/inactive, accepted/rejected, and `area_denied` states | Planned |
| `EmptyState` | `app/components/` | Consistent "no results" message and call to action | Planned |
| `ConfirmDialog` | `app/components/` | Confirmation for deactivation and destructive actions | Planned |
| `EmployeeForm` | `app/components/forms/` | Create/edit employee, including area and access scope | Planned |
| `CardForm` | `app/components/forms/` | Register/edit a card and assign it to an active employee | Planned |
| `DoorForm` | `app/components/forms/` | Create/edit a door, its facility, area, and status | Planned |
| `FacilityForm` | `app/components/forms/` | Create/edit a facility | Planned |
| `CardAssignmentPicker` | `app/components/` | Select an active, unassigned card for an employee | Planned |
| `StatCard` | `app/components/` | Dashboard KPI tile | Planned |
| `AccessRecordRow` | `app/components/` | One immutable scan event with outcome badge and snapshots | Planned |

Shared styling already lives in `app/globals.css` as CSS variables exposed through
Tailwind's `@theme` (`--color-primary`, `--color-accent`, `--color-surface`, etc.).
The written design-planning evidence (palette, typography, and spacing conventions)
is still to be added as a separate document.

## Component hierarchy

```mermaid
flowchart TD
    Root["app/layout.tsx — RootLayout"] --> Header["Header"]
    Root --> Pages["app/*/page.tsx — route pages"]
    Root --> Footer["Footer"]

    Header --> LogoMark1["LogoMark"]
    Header --> NavLinks["NavLinks (use client, usePathname)"]
    Header --> UserMenu["SignIn / UserMenu"]

    Footer --> LogoMark2["LogoMark"]
    Footer --> FooterNav["Platform + Access Control links"]

    Pages --> Dashboard["/ Dashboard"]
    Pages --> Auth["/login, /signup"]
    Pages --> Employees["/employees, /employees/[id]"]
    Pages --> Cards["/cards, /cards/[id]"]
    Pages --> Doors["/doors, /doors/[id]"]
    Pages --> Facilities["/facilities, /facilities/[id]"]
    Pages --> Records["/access-records, /access-records/[id]"]

    Dashboard --> StatCard["StatCard"]
    Employees --> Shared["Shared UI"]
    Cards --> Shared
    Doors --> Shared
    Facilities --> Shared
    Records --> Shared

    Shared --> PageHeader["PageHeader"]
    Shared --> SearchFilterBar["SearchFilterBar"]
    Shared --> DataTable["DataTable"]
    Shared --> Pagination["Pagination"]
    Shared --> StatusBadge["StatusBadge"]
    Shared --> EmptyState["EmptyState"]
    Shared --> ConfirmDialog["ConfirmDialog"]

    Employees --> EmployeeForm["EmployeeForm"]
    Cards --> CardForm["CardForm"]
    Cards --> CardAssignmentPicker["CardAssignmentPicker"]
    Doors --> DoorForm["DoorForm"]
    Facilities --> FacilityForm["FacilityForm"]
    Records --> AccessRecordRow["AccessRecordRow"]
```

## Highest-priority pages and components for Week 04

1. **Shared foundation first (blocks everything else).** Define `lib/types.ts` for the
   domain types (`Employee`, `RfidCard`, `Door`, `Facility`, `AccessRecord`, `Area`) and a
   `lib/db.ts` data-access layer for Neon. Then build `PageHeader`, `DataTable`,
   `SearchFilterBar`, `StatusBadge`, `EmptyState`, and `Pagination`.
2. **`/login` + protected layout.** Authentication and the authorization guard must exist
   before any management page can be tested (FR-001, FR-002).
3. **`/employees` and `/employees/[id]`.** Employee identity is the basis for card
   assignment and for interpreting access history (story 2).
4. **`/cards` and `/cards/[id]`.** Registering, assigning, and deactivating credentials
   is the core administration workflow (story 3).
5. **`/access-records` and `/access-records/[id]`.** Searchable, immutable event history
   is the main purpose of the application (story 5).
6. **`/facilities` and `/doors` (second wave).** Needed to organize scans, but can follow
   once the employee → card → record flow works end to end (story 4).

**Dependencies to respect**

- Types and DB helpers must be merged before feature pages start fetching data.
- `/login` must be merged before protected routes can be verified.
- `StatusBadge` must exist before the list pages can render `accepted`, `rejected`, and
  `area_denied` outcomes consistently.
- Feature ownership and the asynchronous check-in cadence are confirmed in the team
  meeting and tracked on the GitHub Project Board.
