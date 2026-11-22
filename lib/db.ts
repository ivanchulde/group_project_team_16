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

export async function getEmployeeById(id: string): Promise<Employee | null> {
  if (!isUuid(id)) return null;
  const rows = await query<EmployeeRow>`
    select id, employee_number, full_name, job_title, department, area_id,
           access_scope, email, is_active, created_at, deactivated_at
    from employees
    where id = ${id}
  `;
  return rows[0] ? mapEmployee(rows[0]) : null;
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
