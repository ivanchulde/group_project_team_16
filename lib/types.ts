/**
 * Shared domain types for the RFID 911 access-management app.
 *
 * Timestamps are ISO-8601 strings because they cross the Server Component /
 * Client Component boundary, where `Date` values are not serializable.
 * Nullable fields mirror the database schema in `db/schema.sql`.
 */

export type AccessScope = "area" | "all";
export type CardStatus = "active" | "inactive" | "lost";
export type AccessOutcome = "accepted" | "rejected";
export type UserRole = "admin" | "security_staff";

export type RejectionReason =
  | "unknown_card"
  | "inactive_card"
  | "unassigned_card"
  | "inactive_employee"
  | "inactive_door"
  | "invalid_timestamp"
  | "duplicate_event"
  | "area_denied"
  | "other";

export interface Area {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  deactivatedAt: string | null;
}

export interface Employee {
  id: string;
  employeeNumber: string;
  fullName: string;
  jobTitle: string | null;
  department: string | null;
  areaId: string | null;
  accessScope: AccessScope;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  deactivatedAt: string | null;
}

export interface EmployeeWithArea extends Employee {
  area: Pick<Area, "id" | "code" | "name"> | null;
}

export interface Facility {
  id: string;
  code: string;
  name: string;
  address: string | null;
  isActive: boolean;
  createdAt: string;
  deactivatedAt: string | null;
}

export interface Door {
  id: string;
  facilityId: string;
  areaId: string | null;
  code: string;
  name: string;
  locationDescription: string | null;
  isActive: boolean;
  createdAt: string;
  deactivatedAt: string | null;
}

export interface DoorWithContext extends Door {
  facility: Pick<Facility, "id" | "code" | "name">;
  area: Pick<Area, "id" | "code" | "name"> | null;
}

export interface RfidCard {
  id: string;
  cardUid: string;
  status: CardStatus;
  issuedAt: string;
  deactivatedAt: string | null;
}

export interface CardAssignment {
  id: string;
  cardId: string;
  employeeId: string;
  assignedAt: string;
  unassignedAt: string | null;
}

export interface CardAssignmentWithEmployee extends CardAssignment {
  employee: Pick<Employee, "id" | "employeeNumber" | "fullName" | "isActive">;
}

export interface CurrentAssignment {
  cardId: string;
  employeeId: string;
  assignedAt: string;
  employee: Pick<Employee, "id" | "employeeNumber" | "fullName" | "isActive">;
}

/** Read-only projection of a staff user; password hashes never leave the DB layer. */
export interface StaffUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

/** Immutable scan event. Snapshots keep history readable after deactivation. */
export interface AccessRecord {
  id: number;
  eventUid: string | null;
  cardId: string | null;
  employeeId: string | null;
  doorId: string | null;
  facilityId: string | null;
  cardUidSnapshot: string | null;
  employeeNameSnapshot: string | null;
  doorCodeSnapshot: string | null;
  facilityNameSnapshot: string | null;
  outcome: AccessOutcome;
  rejectionReason: RejectionReason | null;
  occurredAt: string;
  receivedAt: string;
  sourceReader: string | null;
  recordedBy: string | null;
}

/** Row counts used to verify the live RRHH dataset and by the dashboard KPIs. */
export interface DatasetCounts {
  areas: number;
  doors: number;
  employees: number;
  accessRecords: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
