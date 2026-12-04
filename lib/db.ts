/**
 * Neon data-access layer for RFID 911.
 *
 * Server-only: every helper runs in a Server Component, Route Handler or Server
 * Action. Connection strings are read from the environment at call time (never
 * at module load) so builds do not require a database and secrets stay out of
 * the client bundle.
 */
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

import type {
  AccessOutcome,
  AccessRecord,
  AccessScope,
  Area,
  CardAssignment,
  CardAssignmentWithEmployee,
  CardStatus,
  CurrentAssignment,
  DatasetCounts,
  Door,
  Employee,
  EmployeeWithArea,
  Facility,
  RejectionReason,
  RfidCard,
  StaffUser,
  UserRole,
} from "@/lib/types";

type SqlQueryFunction = NeonQueryFunction<false, false>;
type SqlValue = string | number | boolean | Date | null | undefined;

let cachedSql: SqlQueryFunction | undefined;

function getSql(): SqlQueryFunction {
  if (cachedSql) return cachedSql;

  const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error(
      "Database connection is not configured. Set DATABASE_URL (or POSTGRES_URL) in .env.local.",
    );
  }

  cachedSql = neon(connectionString);
  return cachedSql;
}

/** Runs a parameterized query and returns explicitly typed rows. */
async function query<T>(strings: TemplateStringsArray, ...values: SqlValue[]): Promise<T[]> {
  const rows = await getSql()(strings, ...values);
  return rows as T[];
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

function toIso(value: string | Date | null): string | null {
  if (value === null) return null;
  return value instanceof Date ? value.toISOString() : value;
}

function requiredIso(value: string | Date): string {
  return toIso(value) ?? "";
}

/* -------------------------------------------------------------------------- */
/* Row shapes (snake_case as returned by Neon)                                */
/* -------------------------------------------------------------------------- */

interface AreaRow {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
  created_at: string | Date;
  deactivated_at: string | Date | null;
}

interface EmployeeRow {
  id: string;
  employee_number: string;
  full_name: string;
  job_title: string | null;
  department: string | null;
  area_id: string | null;
  access_scope: AccessScope;
  email: string | null;
  is_active: boolean;
  created_at: string | Date;
  deactivated_at: string | Date | null;
}

interface EmployeeWithAreaRow extends EmployeeRow {
  area_id: string | null;
  area_code: string | null;
  area_name: string | null;
}

interface FacilityRow {
  id: string;
  code: string;
  name: string;
  address: string | null;
  is_active: boolean;
  created_at: string | Date;
  deactivated_at: string | Date | null;
}

interface DoorRow {
  id: string;
  facility_id: string;
  area_id: string | null;
  code: string;
  name: string;
  location_description: string | null;
  is_active: boolean;
  created_at: string | Date;
  deactivated_at: string | Date | null;
}

interface CardRow {
  id: string;
  card_uid: string;
  status: CardStatus;
  issued_at: string | Date;
  deactivated_at: string | Date | null;
}

interface AssignmentRow {
  id: string;
  card_id: string;
  employee_id: string;
  assigned_at: string | Date;
  unassigned_at: string | Date | null;
  employee_number: string;
  employee_full_name: string;
  employee_is_active: boolean;
}

interface StaffUserRow {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  created_at: string | Date;
  last_login_at: string | Date | null;
}

interface AccessRecordRow {
  id: string | number;
  event_uid: string | null;
  card_id: string | null;
  employee_id: string | null;
  door_id: string | null;
  facility_id: string | null;
  card_uid_snapshot: string | null;
  employee_name_snapshot: string | null;
  door_code_snapshot: string | null;
  facility_name_snapshot: string | null;
  outcome: AccessOutcome;
  rejection_reason: RejectionReason | null;
  occurred_at: string | Date;
  received_at: string | Date;
  source_reader: string | null;
  recorded_by: string | null;
}

interface DatasetCountsRow {
  areas: number;
  doors: number;
  employees: number;
  access_records: number;
}

interface StaffAuthRow {
  id: string;
  email: string;
  full_name: string;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
}

interface SessionUserRow extends StaffUserRow {
  token_hash: string;
  expires_at: string | Date;
}

interface CountRow {
  count: number;
}

interface AssignmentInsertRow {
  id: string;
  card_id: string;
  employee_id: string;
  assigned_at: string | Date;
  unassigned_at: string | Date | null;
}

/** Placeholder hash shipped with `db/seed.sql`; it means "admin not claimed yet". */
export const PLACEHOLDER_ADMIN_HASH = "demo-bcrypt-hash-replace-before-production";

/* -------------------------------------------------------------------------- */
/* Mappers                                                                    */
/* -------------------------------------------------------------------------- */

function mapArea(row: AreaRow): Area {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    isActive: row.is_active,
    createdAt: requiredIso(row.created_at),
    deactivatedAt: toIso(row.deactivated_at),
  };
}

function mapEmployee(row: EmployeeRow): Employee {
  return {
    id: row.id,
    employeeNumber: row.employee_number,
    fullName: row.full_name,
    jobTitle: row.job_title,
    department: row.department,
    areaId: row.area_id,
    accessScope: row.access_scope,
    email: row.email,
    isActive: row.is_active,
    createdAt: requiredIso(row.created_at),
    deactivatedAt: toIso(row.deactivated_at),
  };
}

function mapEmployeeWithArea(row: EmployeeWithAreaRow): EmployeeWithArea {
  return {
    ...mapEmployee(row),
    area:
      row.area_id && row.area_code && row.area_name
        ? { id: row.area_id, code: row.area_code, name: row.area_name }
        : null,
  };
}

function mapFacility(row: FacilityRow): Facility {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    address: row.address,
    isActive: row.is_active,
    createdAt: requiredIso(row.created_at),
    deactivatedAt: toIso(row.deactivated_at),
  };
}

function mapDoor(row: DoorRow): Door {
  return {
    id: row.id,
    facilityId: row.facility_id,
    areaId: row.area_id,
    code: row.code,
    name: row.name,
    locationDescription: row.location_description,
    isActive: row.is_active,
    createdAt: requiredIso(row.created_at),
    deactivatedAt: toIso(row.deactivated_at),
  };
}

function mapCard(row: CardRow): RfidCard {
  return {
    id: row.id,
    cardUid: row.card_uid,
    status: row.status,
    issuedAt: requiredIso(row.issued_at),
    deactivatedAt: toIso(row.deactivated_at),
  };
}

function mapAssignment(row: AssignmentRow): CardAssignmentWithEmployee {
  return {
    id: row.id,
    cardId: row.card_id,
    employeeId: row.employee_id,
    assignedAt: requiredIso(row.assigned_at),
    unassignedAt: toIso(row.unassigned_at),
    employee: {
      id: row.employee_id,
      employeeNumber: row.employee_number,
      fullName: row.employee_full_name,
      isActive: row.employee_is_active,
    },
  };
}

function mapStaffUser(row: StaffUserRow): StaffUser {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    isActive: row.is_active,
    createdAt: requiredIso(row.created_at),
    lastLoginAt: toIso(row.last_login_at),
  };
}

function mapAccessRecord(row: AccessRecordRow): AccessRecord {
  return {
    id: Number(row.id),
    eventUid: row.event_uid,
    cardId: row.card_id,
    employeeId: row.employee_id,
    doorId: row.door_id,
    facilityId: row.facility_id,
    cardUidSnapshot: row.card_uid_snapshot,
    employeeNameSnapshot: row.employee_name_snapshot,
    doorCodeSnapshot: row.door_code_snapshot,
    facilityNameSnapshot: row.facility_name_snapshot,
    outcome: row.outcome,
    rejectionReason: row.rejection_reason,
    occurredAt: requiredIso(row.occurred_at),
    receivedAt: requiredIso(row.received_at),
    sourceReader: row.source_reader,
    recordedBy: row.recorded_by,
  };
}

/* -------------------------------------------------------------------------- */
/* Public query helpers                                                       */
/* -------------------------------------------------------------------------- */

export async function getAreas(activeOnly = true): Promise<Area[]> {
  const rows = activeOnly
    ? await query<AreaRow>`
        select id, code, name, is_active, created_at, deactivated_at
        from areas
        where is_active
        order by name, code
      `
    : await query<AreaRow>`
        select id, code, name, is_active, created_at, deactivated_at
        from areas
        order by is_active desc, name, code
      `;
  return rows.map(mapArea);
}

export async function getEmployees(activeOnly = true): Promise<EmployeeWithArea[]> {
  const rows = activeOnly
    ? await query<EmployeeWithAreaRow>`
        select e.id, e.employee_number, e.full_name, e.job_title, e.department,
               e.area_id, e.access_scope, e.email, e.is_active, e.created_at,
               e.deactivated_at, a.code as area_code, a.name as area_name
        from employees e
        left join areas a on a.id = e.area_id
        where e.is_active
        order by e.full_name
      `
    : await query<EmployeeWithAreaRow>`
        select e.id, e.employee_number, e.full_name, e.job_title, e.department,
               e.area_id, e.access_scope, e.email, e.is_active, e.created_at,
               e.deactivated_at, a.code as area_code, a.name as area_name
        from employees e
        left join areas a on a.id = e.area_id
        order by e.is_active desc, e.full_name
      `;
  return rows.map(mapEmployeeWithArea);
}


/**
 * KPI functions: Queries the required data to fill the KPI charts in the main dashboard
 */

export async function getTotalActiveEmployees() {
  const rows = await query<{
    area_name: string;
    active_employees: number;
    active_doors: number;
    accepted_access: number;
    rejected_access: number;
  }>`
    WITH active_employee_counts AS (
      SELECT area_id, COUNT(*)::int AS active_employees
      FROM employees
      WHERE is_active = true
      GROUP BY area_id
    ),
    active_door_counts AS (
      SELECT area_id, COUNT(*)::int AS active_doors
      FROM doors
      WHERE is_active = true
      GROUP BY area_id
    ),
    access_counts AS (
      SELECT
        e.area_id,
        COUNT(*) FILTER (WHERE ar.outcome = 'accepted')::int AS accepted_access,
        COUNT(*) FILTER (WHERE ar.outcome = 'rejected')::int AS rejected_access
      FROM access_records ar
      JOIN employees e ON e.id = ar.employee_id
      GROUP BY e.area_id
    )
    SELECT
      a.name AS "area_name",
      COALESCE(aec.active_employees, 0) AS "active_employees",
      COALESCE(adc.active_doors, 0) AS "active_doors",
      COALESCE(ac.accepted_access, 0) AS "accepted_access",
      COALESCE(ac.rejected_access, 0) AS "rejected_access"
    FROM areas a
      LEFT JOIN active_employee_counts aec ON aec.area_id = a.id
      LEFT JOIN active_door_counts adc ON adc.area_id = a.id
      LEFT JOIN access_counts ac ON ac.area_id = a.id
    WHERE a.is_active = true
    ORDER BY a.name;
  `;
  return rows;
}

export async function getRecentAccessActivity() {
  const rows = await query<{
    occurred_at: Date;
    accepted_access: number;
    rejected_access: number;
  }>`
    WITH latest AS (
      SELECT MAX(occurred_at) AS max_occurred_at
      FROM access_records
    )
    SELECT
      date_trunc('day', ar.occurred_at) AS occurred_at,
      COUNT(*) FILTER (WHERE ar.outcome = 'accepted')::int AS accepted_access,
      COUNT(*) FILTER (WHERE ar.outcome = 'rejected')::int AS rejected_access
    FROM access_records ar
      CROSS JOIN latest l
    WHERE ar.occurred_at >= date_trunc('day', l.max_occurred_at) - INTERVAL '6 days'
      AND ar.occurred_at <= l.max_occurred_at
    GROUP BY date_trunc('day', ar.occurred_at)
    ORDER BY date_trunc('day', ar.occurred_at) ASC;
  `;
  return rows;
}

export async function getEmployeeById(id: string): Promise<EmployeeWithArea | null> {
  if (!isUuid(id)) return null;
  const rows = await query<EmployeeWithAreaRow>`
    select e.id, e.employee_number, e.full_name, e.job_title, e.department,
           e.area_id, e.access_scope, e.email, e.is_active, e.created_at,
           e.deactivated_at, a.code as area_code, a.name as area_name
    from employees e
    left join areas a on a.id = e.area_id
    where e.id = ${id}
  `;
  return rows[0] ? mapEmployeeWithArea(rows[0]) : null;
}

export async function createEmployee(input: {
  employeeNumber: string;
  fullName: string;
  jobTitle: string | null;
  department: string | null;
  areaId: string | null;
  accessScope: AccessScope;
  email: string | null;
}): Promise<Employee> {
  const rows = await query<EmployeeRow>`
    insert into employees (
      employee_number, full_name, job_title, department, area_id, access_scope, email
    )
    values (
      ${input.employeeNumber}, ${input.fullName}, ${input.jobTitle}, ${input.department},
      ${input.areaId}, ${input.accessScope}, ${input.email}
    )
    returning id, employee_number, full_name, job_title, department, area_id,
              access_scope, email, is_active, created_at, deactivated_at
  `;
  return mapEmployee(rows[0]);
}

export async function updateEmployee(
  id: string,
  input: {
    employeeNumber: string;
    fullName: string;
    jobTitle: string | null;
    department: string | null;
    areaId: string | null;
    accessScope: AccessScope;
    email: string | null;
  },
): Promise<Employee | null> {
  const rows = await query<EmployeeRow>`
    update employees
    set employee_number = ${input.employeeNumber},
        full_name = ${input.fullName},
        job_title = ${input.jobTitle},
        department = ${input.department},
        area_id = ${input.areaId},
        access_scope = ${input.accessScope},
        email = ${input.email}
    where id = ${id} and is_active
    returning id, employee_number, full_name, job_title, department, area_id,
              access_scope, email, is_active, created_at, deactivated_at
  `;
  return rows[0] ? mapEmployee(rows[0]) : null;
}

/** Logical deactivation; also releases any card currently assigned. */
export async function deactivateEmployee(id: string): Promise<void> {
  await query`
    with closed as (
      update card_assignments set unassigned_at = now()
      where employee_id = ${id} and unassigned_at is null
      returning id
    )
    update employees
    set is_active = false, deactivated_at = now()
    where id = ${id} and is_active
  `;
}

export async function getFacilities(activeOnly = true): Promise<Facility[]> {
  const rows = activeOnly
    ? await query<FacilityRow>`
        select id, code, name, address, is_active, created_at, deactivated_at
        from facilities
        where is_active
        order by name, code
      `
    : await query<FacilityRow>`
        select id, code, name, address, is_active, created_at, deactivated_at
        from facilities
        order by is_active desc, name, code
      `;
  return rows.map(mapFacility);
}

export async function getDoors(activeOnly = true): Promise<Door[]> {
  const rows = activeOnly
    ? await query<DoorRow>`
        select id, facility_id, area_id, code, name, location_description,
               is_active, created_at, deactivated_at
        from doors
        where is_active
        order by code
      `
    : await query<DoorRow>`
        select id, facility_id, area_id, code, name, location_description,
               is_active, created_at, deactivated_at
        from doors
        order by is_active desc, code
      `;
  return rows.map(mapDoor);
}

export async function getCards(): Promise<RfidCard[]> {
  const rows = await query<CardRow>`
    select id, card_uid, status, issued_at, deactivated_at
    from rfid_cards
    order by issued_at desc, card_uid
  `;
  return rows.map(mapCard);
}

export async function getCardById(id: string): Promise<RfidCard | null> {
  if (!isUuid(id)) return null;
  const rows = await query<CardRow>`
    select id, card_uid, status, issued_at, deactivated_at
    from rfid_cards
    where id = ${id}
  `;
  return rows[0] ? mapCard(rows[0]) : null;
}

/** One row per active assignment; the schema guarantees at most one per card/employee. */
export async function getCurrentAssignments(): Promise<CurrentAssignment[]> {
  const rows = await query<AssignmentRow>`
    select ca.id, ca.card_id, ca.employee_id, ca.assigned_at, ca.unassigned_at,
           e.employee_number, e.full_name as employee_full_name, e.is_active as employee_is_active
    from card_assignments ca
    join employees e on e.id = ca.employee_id
    where ca.unassigned_at is null
    order by ca.assigned_at desc
  `;
  return rows.map((row) => {
    const assignment = mapAssignment(row);
    return {
      cardId: assignment.cardId,
      employeeId: assignment.employeeId,
      assignedAt: assignment.assignedAt,
      employee: assignment.employee,
    };
  });
}

export async function getAssignmentHistory(cardId: string): Promise<CardAssignmentWithEmployee[]> {
  if (!isUuid(cardId)) return [];
  const rows = await query<AssignmentRow>`
    select ca.id, ca.card_id, ca.employee_id, ca.assigned_at, ca.unassigned_at,
           e.employee_number, e.full_name as employee_full_name, e.is_active as employee_is_active
    from card_assignments ca
    join employees e on e.id = ca.employee_id
    where ca.card_id = ${cardId}
    order by ca.assigned_at desc
  `;
  return rows.map(mapAssignment);
}

export async function getAccessRecords(limit = 50): Promise<AccessRecord[]> {
  const rows = await query<AccessRecordRow>`
    select id, event_uid, card_id, employee_id, door_id, facility_id,
           card_uid_snapshot, employee_name_snapshot, door_code_snapshot,
           facility_name_snapshot, outcome, rejection_reason, occurred_at,
           received_at, source_reader, recorded_by
    from access_records
    order by occurred_at desc, id desc
    limit ${limit}
  `;
  return rows.map(mapAccessRecord);
}

export interface AccessRecordFilters {
  outcome?: AccessOutcome | null;
  employeeId?: string | null;
  cardId?: string | null;
  facilityId?: string | null;
  doorId?: string | null;
  from?: string | null;
  to?: string | null;
}

export interface AccessRecordPage {
  items: AccessRecord[];
  total: number;
}

function optionalUuid(value: string | null | undefined): string | null {
  return value && isUuid(value) ? value : null;
}

function optionalTimestamp(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Filtered, paginated read model for the immutable access history. */
export async function getAccessRecordsPage(
  input: AccessRecordFilters & { limit?: number; offset?: number } = {},
): Promise<AccessRecordPage> {
  const limit = Math.min(Math.max(Math.trunc(input.limit ?? 25), 1), 200);
  const offset = Math.max(Math.trunc(input.offset ?? 0), 0);
  const outcome = input.outcome ?? null;
  const employeeId = optionalUuid(input.employeeId);
  const cardId = optionalUuid(input.cardId);
  const facilityId = optionalUuid(input.facilityId);
  const doorId = optionalUuid(input.doorId);
  const from = optionalTimestamp(input.from);
  const to = optionalTimestamp(input.to);

  const rows = await query<AccessRecordRow>`
    select id, event_uid, card_id, employee_id, door_id, facility_id,
           card_uid_snapshot, employee_name_snapshot, door_code_snapshot,
           facility_name_snapshot, outcome, rejection_reason, occurred_at,
           received_at, source_reader, recorded_by
    from access_records
    where (${outcome}::access_outcome is null or outcome = ${outcome}::access_outcome)
      and (${employeeId}::uuid is null or employee_id = ${employeeId}::uuid)
      and (${cardId}::uuid is null or card_id = ${cardId}::uuid)
      and (${facilityId}::uuid is null or facility_id = ${facilityId}::uuid)
      and (${doorId}::uuid is null or door_id = ${doorId}::uuid)
      and (${from}::timestamptz is null or occurred_at >= ${from}::timestamptz)
      and (${to}::timestamptz is null or occurred_at <= ${to}::timestamptz)
    order by occurred_at desc, id desc
    limit ${limit} offset ${offset}
  `;

  const countRows = await query<CountRow>`
    select count(*)::int as count
    from access_records
    where (${outcome}::access_outcome is null or outcome = ${outcome}::access_outcome)
      and (${employeeId}::uuid is null or employee_id = ${employeeId}::uuid)
      and (${cardId}::uuid is null or card_id = ${cardId}::uuid)
      and (${facilityId}::uuid is null or facility_id = ${facilityId}::uuid)
      and (${doorId}::uuid is null or door_id = ${doorId}::uuid)
      and (${from}::timestamptz is null or occurred_at >= ${from}::timestamptz)
      and (${to}::timestamptz is null or occurred_at <= ${to}::timestamptz)
  `;

  return { items: rows.map(mapAccessRecord), total: countRows[0]?.count ?? 0 };
}

export async function getAccessRecordById(id: number): Promise<AccessRecord | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const rows = await query<AccessRecordRow>`
    select id, event_uid, card_id, employee_id, door_id, facility_id,
           card_uid_snapshot, employee_name_snapshot, door_code_snapshot,
           facility_name_snapshot, outcome, rejection_reason, occurred_at,
           received_at, source_reader, recorded_by
    from access_records
    where id = ${id}
  `;
  return rows[0] ? mapAccessRecord(rows[0]) : null;
}

export async function getStaffUserByEmail(email: string): Promise<StaffUser | null> {
  const rows = await query<StaffUserRow>`
    select id, email, full_name, role, is_active, created_at, last_login_at
    from staff_users
    where email = ${email}
  `;
  return rows[0] ? mapStaffUser(rows[0]) : null;
}

/** True for PostgreSQL errors such as unique (23505) or foreign-key (23503) violations. */
export function isDbError(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

/* -------------------------------------------------------------------------- */
/* Authentication and sessions                                                */
/* -------------------------------------------------------------------------- */

export async function countConfiguredAdmins(): Promise<number> {
  const rows = await query<CountRow>`
    select count(*)::int as count
    from staff_users
    where role = 'admin' and is_active and password_hash <> ${PLACEHOLDER_ADMIN_HASH}
  `;
  return rows[0]?.count ?? 0;
}

export async function getStaffAuthByEmail(email: string): Promise<StaffAuthRow | null> {
  const rows = await query<StaffAuthRow>`
    select id, email, full_name, password_hash, role, is_active
    from staff_users
    where email = ${email}
  `;
  return rows[0] ?? null;
}

/**
 * First-run bootstrap: if the seeded account still has its placeholder hash,
 * claim it by setting the real email and password. Otherwise create the first
 * administrator. An advisory lock serialises concurrent sign-ups, and `null`
 * means another request already configured an administrator.
 */
export async function createInitialAdmin(input: {
  email: string;
  fullName: string;
  passwordHash: string;
}): Promise<{ id: string; claimedSeed: boolean } | null> {
  const sql = getSql();
  const [, claimedRows, createdRows] = await sql.transaction([
    sql`select pg_advisory_xact_lock(911911)`,
    sql`
      update staff_users
      set email = ${input.email},
          full_name = ${input.fullName},
          password_hash = ${input.passwordHash},
          is_active = true
      where id = (
        select id from staff_users
        where password_hash = ${PLACEHOLDER_ADMIN_HASH} and role = 'admin'
        order by created_at
        limit 1
      )
      returning id
    `,
    sql`
      insert into staff_users (email, full_name, password_hash, role)
      select ${input.email}, ${input.fullName}, ${input.passwordHash}, 'admin'
      where not exists (
        select 1 from staff_users
        where role = 'admin' and is_active and password_hash <> ${PLACEHOLDER_ADMIN_HASH}
      )
      returning id
    `,
  ]);

  const claimed = (claimedRows as { id: string }[])[0];
  if (claimed) return { id: claimed.id, claimedSeed: true };

  const created = (createdRows as { id: string }[])[0];
  if (created) return { id: created.id, claimedSeed: false };

  return null;
}

export async function createSession(input: {
  staffId: string;
  tokenHash: string;
  expiresAt: Date;
}): Promise<void> {
  await query`
    insert into staff_sessions (staff_id, token_hash, expires_at)
    values (${input.staffId}, ${input.tokenHash}, ${input.expiresAt})
  `;
}

export async function getSessionUser(tokenHash: string): Promise<StaffUser | null> {
  const rows = await query<SessionUserRow>`
    select s.token_hash, u.id, u.email, u.full_name, u.role, u.is_active,
           u.created_at, u.last_login_at
    from staff_sessions s
    join staff_users u on u.id = s.staff_id
    where s.token_hash = ${tokenHash} and s.expires_at > now() and u.is_active
  `;
  const row = rows[0];
  if (!row) return null;
  return mapStaffUser(row);
}

export async function deleteSession(tokenHash: string): Promise<void> {
  await query`delete from staff_sessions where token_hash = ${tokenHash}`;
}

export async function touchLastLogin(staffId: string): Promise<void> {
  await query`update staff_users set last_login_at = now() where id = ${staffId}`;
}

/* -------------------------------------------------------------------------- */
/* Cards and assignments (issue #7)                                           */
/* -------------------------------------------------------------------------- */

export async function createCard(input: {
  cardUid: string;
  employeeId: string | null;
}): Promise<RfidCard> {
  // A single statement keeps card creation and its first assignment atomic.
  const rows = await query<CardRow>`
    with new_card as (
      insert into rfid_cards (card_uid, status)
      values (${input.cardUid}, 'active')
      returning id, card_uid, status, issued_at, deactivated_at
    ), new_assignment as (
      insert into card_assignments (card_id, employee_id)
      select new_card.id, ${input.employeeId}::uuid
      from new_card
      where ${input.employeeId}::uuid is not null
      returning id
    )
    select id, card_uid, status, issued_at, deactivated_at from new_card
  `;
  return mapCard(rows[0]);
}

/**
 * Reassigns a card: closes its current assignment and opens a new one in one
 * statement so the "one active assignment per card" index is never violated.
 */
export async function assignCard(input: {
  cardId: string;
  employeeId: string;
}): Promise<CardAssignment> {
  const rows = await query<AssignmentInsertRow>`
    with closed as (
      update card_assignments set unassigned_at = now()
      where card_id = ${input.cardId} and unassigned_at is null
      returning id
    )
    insert into card_assignments (card_id, employee_id)
    values (${input.cardId}, ${input.employeeId})
    returning id, card_id, employee_id, assigned_at, unassigned_at
  `;
  const row = rows[0];
  return {
    id: row.id,
    cardId: row.card_id,
    employeeId: row.employee_id,
    assignedAt: requiredIso(row.assigned_at),
    unassignedAt: toIso(row.unassigned_at),
  };
}

export async function unassignCard(cardId: string): Promise<void> {
  await query`
    update card_assignments set unassigned_at = now()
    where card_id = ${cardId} and unassigned_at is null
  `;
}

export async function deactivateCard(cardId: string): Promise<void> {
  await query`
    with closed as (
      update card_assignments set unassigned_at = now()
      where card_id = ${cardId} and unassigned_at is null
      returning id
    )
    update rfid_cards
    set status = 'inactive', deactivated_at = now()
    where id = ${cardId}
  `;
}

export async function updateCardUid(cardId: string, cardUid: string): Promise<void> {
  await query`update rfid_cards set card_uid = ${cardUid} where id = ${cardId}`;
}

/* -------------------------------------------------------------------------- */
/* Facilities and doors (issue #9)                                            */
/* -------------------------------------------------------------------------- */

export async function getFacilityById(id: string): Promise<Facility | null> {
  if (!isUuid(id)) return null;
  const rows = await query<FacilityRow>`
    select id, code, name, address, is_active, created_at, deactivated_at
    from facilities
    where id = ${id}
  `;
  return rows[0] ? mapFacility(rows[0]) : null;
}

export async function getDoorById(id: string): Promise<Door | null> {
  if (!isUuid(id)) return null;
  const rows = await query<DoorRow>`
    select id, facility_id, area_id, code, name, location_description,
           is_active, created_at, deactivated_at
    from doors
    where id = ${id}
  `;
  return rows[0] ? mapDoor(rows[0]) : null;
}

export async function getDoorsByFacility(facilityId: string): Promise<Door[]> {
  if (!isUuid(facilityId)) return [];
  const rows = await query<DoorRow>`
    select id, facility_id, area_id, code, name, location_description,
           is_active, created_at, deactivated_at
    from doors
    where facility_id = ${facilityId}
    order by code
  `;
  return rows.map(mapDoor);
}

export async function createFacility(input: {
  code: string;
  name: string;
  address: string | null;
}): Promise<Facility> {
  const rows = await query<FacilityRow>`
    insert into facilities (code, name, address)
    values (${input.code}, ${input.name}, ${input.address})
    returning id, code, name, address, is_active, created_at, deactivated_at
  `;
  return mapFacility(rows[0]);
}

export async function updateFacility(
  id: string,
  input: { code: string; name: string; address: string | null },
): Promise<void> {
  await query`
    update facilities set code = ${input.code}, name = ${input.name}, address = ${input.address}
    where id = ${id}
  `;
}

export async function deactivateFacility(id: string): Promise<void> {
  await query`
    update facilities set is_active = false, deactivated_at = now()
    where id = ${id}
  `;
}

export async function createDoor(input: {
  facilityId: string;
  areaId: string | null;
  code: string;
  name: string;
  locationDescription: string | null;
}): Promise<Door> {
  const rows = await query<DoorRow>`
    insert into doors (facility_id, area_id, code, name, location_description)
    values (${input.facilityId}, ${input.areaId}, ${input.code}, ${input.name}, ${input.locationDescription})
    returning id, facility_id, area_id, code, name, location_description,
              is_active, created_at, deactivated_at
  `;
  return mapDoor(rows[0]);
}

export async function updateDoor(
  id: string,
  input: {
    facilityId: string;
    areaId: string | null;
    code: string;
    name: string;
    locationDescription: string | null;
  },
): Promise<void> {
  await query`
    update doors
    set facility_id = ${input.facilityId}, area_id = ${input.areaId}, code = ${input.code},
        name = ${input.name}, location_description = ${input.locationDescription}
    where id = ${id}
  `;
}

export async function deactivateDoor(id: string): Promise<void> {
  await query`
    update doors set is_active = false, deactivated_at = now()
    where id = ${id}
  `;
}

/**
 * Sample query: verifies the connection against the live RRHH dataset
 * (expected counts today: 4 areas, 16 doors, 116 employees, 200 access records).
 */
export async function getDatasetCounts(): Promise<DatasetCounts> {
  const rows = await query<DatasetCountsRow>`
    select
      (select count(*)::int from areas) as areas,
      (select count(*)::int from doors) as doors,
      (select count(*)::int from employees) as employees,
      (select count(*)::int from access_records) as access_records
  `;
  const row = rows[0];
  if (!row) throw new Error("Dataset count query returned no rows.");

  return {
    areas: row.areas,
    doors: row.doors,
    employees: row.employees,
    accessRecords: row.access_records,
  };
}
