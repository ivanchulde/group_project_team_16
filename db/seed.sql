-- RFID 911 — simulated ECU 911 dataset
-- Run with: psql "$DATABASE_URL" -f db/seed.sql
-- Safe to re-run: fixed IDs + ON CONFLICT DO NOTHING.

-- Administrator / security staff
insert into staff_users (id, email, full_name, password_hash, role)
values (
  '55555555-5555-4555-8555-555555555551',
  'admin@ecu911.local',
  'ECU 911 Administrator',
  'demo-bcrypt-hash-replace-before-production',
  'admin'
)
on conflict do nothing;

-- Facilities (locations)
insert into facilities (id, code, name, address, is_active)
values
  ('11111111-1111-4111-8111-111111111111', 'FAC-QTO-01', 'Quito Central', 'Av. Amazonas N34-451, Quito', true),
  ('11111111-1111-4111-8111-111111111112', 'FAC-GYE-02', 'Guayaquil Norte', 'Av. 9 de Octubre 2100, Guayaquil', true)
on conflict do nothing;

-- Doors (DOOR-GYE-DOCK is intentionally inactive for rejected-scan samples)
insert into doors (id, facility_id, code, name, location_description, is_active, deactivated_at)
values
  ('22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111111', 'DOOR-QTO-MAIN', 'Main Entrance', 'Ground floor, main lobby', true, null),
  ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', 'DOOR-QTO-SRV', 'Server Room', 'Level 2, IT area', true, null),
  ('22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111111', 'DOOR-QTO-CTRL', 'Control Center', 'Level 3, operations', true, null),
  ('22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111112', 'DOOR-GYE-DOCK', 'Loading Dock', 'Rear access', false, now() - interval '20 days')
on conflict do nothing;

-- Personnel (EMP-004 is intentionally inactive)
insert into employees (id, employee_number, full_name, job_title, department, email, is_active, deactivated_at)
values
  ('33333333-3333-4333-8333-333333333331', 'EMP-001', 'Ana Torres', 'Dispatcher', 'Operations', 'ana.torres@ecu911.local', true, null),
  ('33333333-3333-4333-8333-333333333332', 'EMP-002', 'Carlos Mena', 'Security Officer', 'Security', 'carlos.mena@ecu911.local', true, null),
  ('33333333-3333-4333-8333-333333333333', 'EMP-003', 'Lucía Rojas', 'IT Specialist', 'Systems', 'lucia.rojas@ecu911.local', true, null),
  ('33333333-3333-4333-8333-333333333334', 'EMP-004', 'Miguel Santos', 'Supervisor', 'Operations', 'miguel.santos@ecu911.local', false, now() - interval '12 days')
on conflict do nothing;

-- RFID cards (RFID-000004 inactive, RFID-000005 active but unassigned)
insert into rfid_cards (id, card_uid, status, issued_at, deactivated_at)
values
  ('44444444-4444-4444-8444-444444444441', 'RFID-000001', 'active', now() - interval '120 days', null),
  ('44444444-4444-4444-8444-444444444442', 'RFID-000002', 'active', now() - interval '100 days', null),
  ('44444444-4444-4444-8444-444444444443', 'RFID-000003', 'active', now() - interval '80 days', null),
  ('44444444-4444-4444-8444-444444444444', 'RFID-000004', 'inactive', now() - interval '60 days', now() - interval '10 days'),
  ('44444444-4444-4444-8444-444444444445', 'RFID-000005', 'active', now() - interval '5 days', null)
on conflict do nothing;

-- Current and historical assignments
insert into card_assignments (id, card_id, employee_id, assigned_at, unassigned_at)
values
  ('66666666-6666-4666-8666-666666666661', '44444444-4444-4444-8444-444444444441', '33333333-3333-4333-8333-333333333331', now() - interval '115 days', null),
  ('66666666-6666-4666-8666-666666666662', '44444444-4444-4444-8444-444444444442', '33333333-3333-4333-8333-333333333332', now() - interval '95 days', null),
  ('66666666-6666-4666-8666-666666666663', '44444444-4444-4444-8444-444444444443', '33333333-3333-4333-8333-333333333333', now() - interval '75 days', null),
  ('66666666-6666-4666-8666-666666666664', '44444444-4444-4444-8444-444444444444', '33333333-3333-4333-8333-333333333334', now() - interval '55 days', now() - interval '10 days')
on conflict do nothing;

-- Access logs: accepted and rejected scans, with snapshots for history
insert into access_records (
  event_uid, card_id, employee_id, door_id, facility_id,
  card_uid_snapshot, employee_name_snapshot, door_code_snapshot, facility_name_snapshot,
  outcome, rejection_reason, occurred_at, source_reader, recorded_by
)
values
  ('EVT-2026-0001',
   '44444444-4444-4444-8444-444444444441', '33333333-3333-4333-8333-333333333331',
   '22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111111',
   'RFID-000001', 'Ana Torres', 'DOOR-QTO-MAIN', 'Quito Central',
   'accepted', null, now() - interval '3 hours', 'READER-QTO-01', null),

  ('EVT-2026-0002',
   '44444444-4444-4444-8444-444444444442', '33333333-3333-4333-8333-333333333332',
   '22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111111',
   'RFID-000002', 'Carlos Mena', 'DOOR-QTO-CTRL', 'Quito Central',
   'accepted', null, now() - interval '2 hours', 'READER-QTO-03', null),

  ('EVT-2026-0003',
   '44444444-4444-4444-8444-444444444443', '33333333-3333-4333-8333-333333333333',
   '22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111',
   'RFID-000003', 'Lucía Rojas', 'DOOR-QTO-SRV', 'Quito Central',
   'accepted', null, now() - interval '90 minutes', 'READER-QTO-02', null),

  ('EVT-2026-0004',
   '44444444-4444-4444-8444-444444444444', '33333333-3333-4333-8333-333333333334',
   '22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111111',
   'RFID-000004', 'Miguel Santos', 'DOOR-QTO-MAIN', 'Quito Central',
   'rejected', 'inactive_card', now() - interval '70 minutes', 'READER-QTO-01', null),

  ('EVT-2026-0005',
   null, null,
   '22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111111',
   'RFID-UNKNOWN-99', null, 'DOOR-QTO-MAIN', 'Quito Central',
   'rejected', 'unknown_card', now() - interval '55 minutes', 'READER-QTO-01', null),

  ('EVT-2026-0006',
   '44444444-4444-4444-8444-444444444445', null,
   '22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111111',
   'RFID-000005', null, 'DOOR-QTO-CTRL', 'Quito Central',
   'rejected', 'unassigned_card', now() - interval '40 minutes', 'READER-QTO-03', null),

  ('EVT-2026-0007',
   '44444444-4444-4444-8444-444444444441', '33333333-3333-4333-8333-333333333331',
   '22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111112',
   'RFID-000001', 'Ana Torres', 'DOOR-GYE-DOCK', 'Guayaquil Norte',
   'rejected', 'inactive_door', now() - interval '25 minutes', 'READER-GYE-04', null),

  ('EVT-2026-0008',
   '44444444-4444-4444-8444-444444444441', '33333333-3333-4333-8333-333333333331',
   '22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111111',
   'RFID-000001', 'Ana Torres', 'DOOR-QTO-MAIN', 'Quito Central',
   'accepted', null, now() - interval '10 minutes', 'READER-QTO-01',
   '55555555-5555-4555-8555-555555555551')
on conflict do nothing;
