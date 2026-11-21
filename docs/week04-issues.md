# Week 04 — GitHub issues draft

These are the issues to create on the Project Board for Week 04. They are derived from
`specs/001-rfid-access-management/spec.md` and the priorities in `docs/architecture.md`.

- **Milestone:** `Week 04`
- **Labels:** `enhancement` (features) / `documentation` (docs)
- **Assignable collaborators on this repo:** `ivanchulde`, `Jose1905`
- **Suggested owners for teammates who still need collaborator access:** David Vega,
  Jose Quiñones, Peter Msamba (assign on the board once they are added to the repo).

---

## Issue 1 — Set up shared types and Neon DB access layer

**Labels:** `enhancement` · **Assignee:** `ivanchulde`

**Body:**
Create the foundation that every feature page depends on.

- [ ] Define domain types in `lib/types.ts`: `Employee`, `RfidCard`, `Door`, `Facility`,
      `AccessRecord`, `Area`, `AccessScope`, `AccessOutcome`.
- [ ] Create `lib/db.ts` using `@neondatabase/serverless` and `DATABASE_URL` / `POSTGRES_URL`.
- [ ] Read connection strings from the environment only; never log or hardcode them.
- [ ] Add typed query helpers for the core entities.
- [ ] Add a sample query that proves the connection works against the live RRHH dataset
      (4 areas, 16 doors, 116 employees, 200 access records).

**Acceptance criteria:** `npm run build` and `npm run lint` pass; importing `lib/db.ts`
from a Server Component returns typed data without `any`.

---

## Issue 2 — Build the shared UI component library

**Labels:** `enhancement` · **Assignee:** `Jose1905`

**Body:**
Create reusable components so the feature pages stay consistent. See the component
table in `docs/architecture.md`.

- [ ] `NavLinks` (extract from `Header`, use `usePathname()` for active state).
- [ ] `PageHeader`, `SearchFilterBar`, `DataTable`, `Pagination`, `StatusBadge`,
      `EmptyState`, `ConfirmDialog`.
- [ ] `StatCard` and `AccessRecordRow`.
- [ ] Use semantic Tailwind tokens from `app/globals.css` — no raw hex values.

**Acceptance criteria:** All components render with the ECU 911 palette and have
loading/empty states; `Header` and `Footer` still work unchanged.

---

## Issue 3 — Implement authentication and protected layout

**Labels:** `enhancement` · **Assignee:** `ivanchulde`

**Body:**
FR-001, FR-002, user story 1.

- [ ] `/signup` — create the first administrator; block public registration afterwards.
- [ ] `/login` and `/api/v1/auth/login`, `/api/v1/auth/logout`.
- [ ] Field-level validation and clear error messages.
- [ ] Protected route group/layout: unauthenticated users are redirected and no
      protected data is returned from APIs.

**Acceptance criteria:** An admin can sign up and sign in; a logged-out visitor cannot
reach `/employees`, `/cards`, `/doors` or `/access-records`.

---

## Issue 4 — Implement employee management

**Labels:** `enhancement` · **Assignee:** `Jose1905` (suggested: David Vega)

**Body:**
User story 2, FR-003, FR-004, FR-009.

- [ ] `/employees` — searchable, paginated list with active-status filter.
- [ ] `/employees/[id]` — detail, edit, logical deactivation.
- [ ] `GET/POST/PATCH/DELETE /api/v1/employees` per the spec contract.
- [ ] Show area and access scope; validate unique identifiers.
- [ ] Deactivation must not delete linked cards or access records.

**Acceptance criteria:** Create → read → update → deactivate works end to end and
historical records remain intact.

---

## Issue 5 — Implement RFID card management and assignment

**Labels:** `enhancement` · **Assignee:** `ivanchulde` (suggested: Peter Msamba)

**Body:**
User story 3, FR-003, FR-005, FR-009.

- [ ] `/cards` — list with status and assigned employee.
- [ ] `/cards/[id]` — detail, assignment history, edit, deactivate.
- [ ] `CardAssignmentPicker`: only active, unassigned cards for active employees.
- [ ] Enforce one active assignment per card and per employee (`unassigned_at IS NULL`).
- [ ] `GET/POST/PATCH/DELETE /api/v1/cards` per the spec contract.

**Acceptance criteria:** A card can be registered, assigned, reassigned and deactivated;
duplicate identifiers and inactive-employee assignments are rejected with clear errors.

---

## Issue 6 — Implement access-records search and detail

**Labels:** `enhancement` · **Assignee:** `Jose1905` (suggested: Ivan Chulde)

**Body:**
User story 5, FR-006, FR-007, FR-008, FR-010, FR-012.

- [ ] `/access-records` — searchable, filterable (date range, employee, card, door,
      facility, outcome), paginated; stable ordering.
- [ ] `/access-records/[id]` — immutable detail with snapshots of employee/card/door/facility.
- [ ] `GET /api/v1/access-records` and `GET /api/v1/access-records/{recordId}`.
- [ ] `POST /api/v1/access-events` using `can_access()`; log accepted and rejected
      outcomes, including `area_denied`. No UPDATE/DELETE on records (trigger enforces it).
- [ ] Empty state when a query returns no events.

**Acceptance criteria:** A submitted scan produces a searchable record within 5 seconds;
records cannot be edited or deleted through standard operations.

---

## Issue 7 — Implement facilities and doors management

**Labels:** `enhancement` · **Assignee:** `ivanchulde` (suggested: Jose Quiñones)

**Body:**
User story 4, FR-003, FR-004, FR-009. Second wave, after the employee → card → record flow works.

- [ ] `/facilities` list and `/facilities/[id]` detail with its doors.
- [ ] `/doors` list filterable by facility, area and status.
- [ ] `FacilityForm` and `DoorForm`; doors carry facility, area and status.
- [ ] `GET/POST/PATCH/DELETE` endpoints for both entities.
- [ ] Logical deactivation only; historical events keep their door/facility snapshots.

**Acceptance criteria:** A door can be created under a facility, filtered, edited and
deactivated without changing past access records.

---

## Issue 8 — Dashboard KPIs on the landing page

**Labels:** `enhancement` · **Assignee:** `Jose1905`

**Body:**
User story 5 dashboard, using `docs/architecture.md` route `/`.

- [ ] Show KPI tiles: active employees, active cards, doors, and today's accepted/rejected scans.
- [ ] Show a recent access-activity list with `StatusBadge` outcomes.
- [ ] Fetch data through `lib/db.ts`; handle loading and empty states.
- [ ] Keep the existing ECU 911 hero, modules and access-rules sections.

**Acceptance criteria:** The dashboard renders live counts from the RRHH dataset and
degrades gracefully if a query fails.

---

## Issue 9 — Finalize design documentation and Copilot instructions

**Labels:** `documentation` · **Assignee:** `Jose1905`

**Body:**
Week 04 deliverables drafted during the Week 3 meeting.

- [ ] Review and refine `.github/copilot-instructions.md` with the whole team.
- [ ] Add `docs/design.md` with the agreed palette (`#E12921`, `#858585`, white),
      typography, spacing and layout conventions.
- [ ] Make sure `docs/architecture.md` and `docs/data-model.md` match the implementation.

**Acceptance criteria:** All four members have reviewed the files and the design
decisions are documented in writing, not only in code.
