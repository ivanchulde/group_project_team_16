-- RFID 911 — PostgreSQL schema (Neon via Vercel Marketplace)
-- Run with: psql "$DATABASE_URL" -f db/schema.sql

create extension if not exists pgcrypto;
create extension if not exists citext;

-- Enums (DO blocks keep the script re-runnable)
do $$ begin
  create type user_role as enum ('admin', 'security_staff');
exception when duplicate_object then null; end $$;

do $$ begin
  create type card_status as enum ('active', 'inactive', 'lost');
exception when duplicate_object then null; end $$;

do $$ begin
  create type access_outcome as enum ('accepted', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type rejection_reason as enum (
    'unknown_card',
    'inactive_card',
    'unassigned_card',
    'inactive_employee',
    'inactive_door',
    'invalid_timestamp',
    'duplicate_event',
    'other'
  );
exception when duplicate_object then null; end $$;

-- Authorized staff / administrators
create table if not exists staff_users (
  id            uuid primary key default gen_random_uuid(),
  email         citext not null unique,
  full_name     text not null,
  password_hash text not null,
  role          user_role not null default 'admin',
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  last_login_at timestamptz
);

-- ECU 911 personnel
create table if not exists employees (
  id              uuid primary key default gen_random_uuid(),
  employee_number text not null unique,
  full_name       text not null,
  job_title       text,
  department      text,
  email           citext unique,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  deactivated_at  timestamptz,
  check (
    (is_active and deactivated_at is null)
    or (not is_active and deactivated_at is not null)
  )
);

-- Physical locations that group doors
create table if not exists facilities (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique,
  name           text not null,
  address        text,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  deactivated_at timestamptz,
  check (
    (is_active and deactivated_at is null)
    or (not is_active and deactivated_at is not null)
  )
);

-- Access points inside a facility
create table if not exists doors (
  id                   uuid primary key default gen_random_uuid(),
  facility_id          uuid not null references facilities(id) on delete restrict,
  code                 text not null unique,
  name                 text not null,
  location_description text,
  is_active            boolean not null default true,
  created_at           timestamptz not null default now(),
  deactivated_at       timestamptz,
  check (
    (is_active and deactivated_at is null)
    or (not is_active and deactivated_at is not null)
  )
);

create index if not exists doors_facility_idx on doors (facility_id);

-- RFID credentials
create table if not exists rfid_cards (
  id             uuid primary key default gen_random_uuid(),
  card_uid       text not null unique,
  status         card_status not null default 'active',
  issued_at      timestamptz not null default now(),
  deactivated_at timestamptz,
  check (
    (status = 'active' and deactivated_at is null)
    or (status <> 'active' and deactivated_at is not null)
  )
);

create index if not exists rfid_cards_status_idx on rfid_cards (status);

-- Assignment history: current row has unassigned_at IS NULL
create table if not exists card_assignments (
  id            uuid primary key default gen_random_uuid(),
  card_id       uuid not null references rfid_cards(id) on delete restrict,
  employee_id   uuid not null references employees(id) on delete restrict,
  assigned_at   timestamptz not null default now(),
  unassigned_at timestamptz,
  check (unassigned_at is null or unassigned_at >= assigned_at)
);

create unique index if not exists one_active_assignment_per_card
  on card_assignments (card_id) where unassigned_at is null;
create unique index if not exists one_active_assignment_per_employee
  on card_assignments (employee_id) where unassigned_at is null;
create index if not exists card_assignments_employee_idx
  on card_assignments (employee_id, assigned_at desc);

-- Immutable access logs
create table if not exists access_records (
  id                      bigint generated always as identity primary key,
  event_uid               text unique,
  card_id                 uuid references rfid_cards(id) on delete restrict,
  employee_id             uuid references employees(id) on delete restrict,
  door_id                 uuid references doors(id) on delete restrict,
  facility_id             uuid references facilities(id) on delete restrict,
  card_uid_snapshot       text,
  employee_name_snapshot  text,
  door_code_snapshot      text,
  facility_name_snapshot  text,
  outcome                 access_outcome not null,
  rejection_reason        rejection_reason,
  occurred_at             timestamptz not null,
  received_at             timestamptz not null default now(),
  source_reader           text,
  recorded_by             uuid references staff_users(id) on delete restrict,
  check (
    (outcome = 'accepted' and rejection_reason is null)
    or (outcome = 'rejected' and rejection_reason is not null)
  )
);

create index if not exists access_records_occurred_idx
  on access_records (occurred_at desc, id desc);
create index if not exists access_records_employee_idx
  on access_records (employee_id, occurred_at desc);
create index if not exists access_records_card_idx
  on access_records (card_id, occurred_at desc);
create index if not exists access_records_door_idx
  on access_records (door_id, occurred_at desc);
create index if not exists access_records_facility_idx
  on access_records (facility_id, occurred_at desc);
create index if not exists access_records_outcome_idx
  on access_records (outcome, occurred_at desc);

-- Enforce immutability: application roles may INSERT but never UPDATE/DELETE logs.
create or replace function prevent_access_record_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'access_records are immutable; % is not allowed', tg_op
    using errcode = 'integrity_constraint_violation';
end;
$$;

drop trigger if exists access_records_immutable on access_records;
create trigger access_records_immutable
before update or delete on access_records
for each row execute function prevent_access_record_mutation();
