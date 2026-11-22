-- RFID 911 — PostgreSQL schema (Neon via Vercel Marketplace)
-- Run with: psql "$DATABASE_URL" -f db/schema.sql

create extension if not exists pgcrypto;
create extension if not exists citext;

-- Enums (DO blocks keep the script re-runnable)
do $$ begin
  create type user_role as enum ('admin', 'security_staff');
exception when duplicate_object then null; end $$;

do $$ begin
  create type access_scope as enum ('area', 'all');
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
    'area_denied',
    'other'
  );
exception when duplicate_object then null; end $$;

alter type rejection_reason add value if not exists 'area_denied';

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

-- Server-side session records. Tokens are signed; only their hashes are stored
-- so a session can be revoked without exposing a usable credential.
create table if not exists staff_sessions (
  id          uuid primary key default gen_random_uuid(),
  staff_id    uuid not null references staff_users(id) on delete cascade,
  token_hash  text not null unique,
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);
create index if not exists staff_sessions_staff_idx on staff_sessions (staff_id);

-- ECU 911 personnel
create table if not exists employees (
  id              uuid primary key default gen_random_uuid(),
  employee_number text not null unique,
  full_name       text not null,
  job_title       text,
  department      text,
  area_id         uuid,
  access_scope    access_scope not null default 'area',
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

-- ECU 911 areas (Ingreso, Salida, Operaciones, Tecnologia, Administracion)
create table if not exists areas (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,
  name          text not null,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  deactivated_at timestamptz,
  check (
    (is_active and deactivated_at is null)
    or (not is_active and deactivated_at is not null)
  )
);

-- Access points inside a facility, belonging to one area
create table if not exists doors (
  id                   uuid primary key default gen_random_uuid(),
  facility_id          uuid not null references facilities(id) on delete restrict,
  area_id              uuid,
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

-- Columns added defensively so the script also upgrades an existing database.
alter table employees add column if not exists area_id uuid;
alter table employees add column if not exists access_scope access_scope not null default 'area';
alter table doors add column if not exists area_id uuid;

create index if not exists doors_facility_idx on doors (facility_id);
create index if not exists doors_area_idx on doors (area_id);
create index if not exists employees_area_idx on employees (area_id);

-- Foreign keys added defensively so the script can be re-run on an existing DB.
do $$ begin
  alter table employees add constraint employees_area_fk
    foreign key (area_id) references areas(id) on delete restrict;
exception when duplicate_object then null; end $$;

do $$ begin
  alter table doors add constraint doors_area_fk
    foreign key (area_id) references areas(id) on delete restrict;
exception when duplicate_object then null; end $$;

-- Access rule: active employee with an active assigned card may enter an active
-- door when scopes match, or always when the employee has full access.
create or replace function can_access(p_employee_id uuid, p_door_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from employees e
    join doors d on d.id = p_door_id
    join areas a on a.id = d.area_id
    where e.id = p_employee_id
      and e.is_active
      and d.is_active
      and a.is_active
      and (e.access_scope = 'all' or e.area_id = d.area_id)
      and exists (
        select 1
        from card_assignments ca
        join rfid_cards c on c.id = ca.card_id
        where ca.employee_id = e.id
          and ca.unassigned_at is null
          and c.status = 'active'
      )
  );
$$;

create or replace view v_access_matrix as
select
  a.name as area,
  d.code as door,
  e.employee_number,
  e.full_name,
  e.access_scope,
  can_access(e.id, d.id) as allowed
from doors d
join areas a on a.id = d.area_id
cross join employees e
where d.is_active and e.is_active
order by a.name, d.code, e.full_name;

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
