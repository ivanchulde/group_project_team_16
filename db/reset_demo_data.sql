-- RFID 911 — limpieza de los datos de demostracion.
-- Conserva staff_users (cuenta administradora) para no romper el inicio de sesion.
-- El respaldo previo esta en db/backup_2026-11-21.json
-- Ejecutar antes de db/seed_rrhh.sql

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

delete from access_records;
delete from card_assignments;
delete from rfid_cards;
delete from doors;
delete from employees;
delete from areas;
delete from facilities;

alter table access_records alter column id restart with 1;

create trigger access_records_immutable
before update or delete on access_records
for each row execute function prevent_access_record_mutation();
