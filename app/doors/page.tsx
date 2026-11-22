export const instant = false;

import Link from "next/link";

import { SignOutButton } from "@/app/components/auth/SignOutButton";
import { DoorForm } from "@/app/components/forms/DoorForm";
import { requireUser } from "@/lib/auth";
import { getAreas, getDoors, getFacilities } from "@/lib/db";

interface DoorsPageProps {
  searchParams: Promise<{ facility?: string; area?: string; active?: string }>;
}

export default async function DoorsPage({ searchParams }: DoorsPageProps) {
  const user = await requireUser();
  const { facility: facilityFilter = "", area: areaFilter = "", active = "" } = await searchParams;

  const [doors, facilities, areas] = await Promise.all([
    getDoors(false),
    getFacilities(false),
    getAreas(false),
  ]);

  const filteredDoors = doors.filter((door) => {
    if (facilityFilter && door.facilityId !== facilityFilter) return false;
    if (areaFilter && door.areaId !== areaFilter) return false;
    if (active === "true" && !door.isActive) return false;
    if (active === "false" && door.isActive) return false;
    return true;
  });

  const facilityName = new Map(facilities.map((item) => [item.id, item.name]));
  const areaName = new Map(areas.map((area) => [area.id, area.name]));
  const facilityOptions = facilities.map((item) => ({ id: item.id, label: `${item.code} · ${item.name}` }));
  const areaOptions = areas.map((area) => ({ id: area.id, label: area.name }));

  const inputClass =
    "mt-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40";

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-primary">
            Puntos de acceso
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Puertas</h1>
          <p className="mt-2 text-sm text-muted">
            Sesión activa: {user.fullName} · {filteredDoors.length} de {doors.length} puertas
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/facilities" className="text-sm font-semibold text-primary-dark hover:underline">
            Instalaciones
          </Link>
          <Link href="/" className="text-sm font-semibold text-primary-dark hover:underline">
            Inicio
          </Link>
          <SignOutButton />
        </div>
      </div>

      <form method="get" className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
        <div>
          <label className="text-sm font-medium text-foreground" htmlFor="filter-facility">Instalación</label>
          <select id="filter-facility" name="facility" defaultValue={facilityFilter} className={inputClass}>
            <option value="">Todas</option>
            {facilities.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-foreground" htmlFor="filter-area">Área</label>
          <select id="filter-area" name="area" defaultValue={areaFilter} className={inputClass}>
            <option value="">Todas</option>
            {areas.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-foreground" htmlFor="filter-active">Estado</label>
          <select id="filter-active" name="active" defaultValue={active} className={inputClass}>
            <option value="">Todos</option>
            <option value="true">Activas</option>
            <option value="false">Inactivas</option>
          </select>
        </div>
        <button type="submit" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark">
          Filtrar
        </button>
        <Link href="/doors" className="pb-2 text-sm font-semibold text-primary-dark hover:underline">
          Limpiar
        </Link>
      </form>

      <section className="mb-6 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Nueva puerta</h2>
        <DoorForm facilities={facilityOptions} areas={areaOptions} />
      </section>

      <div className="overflow-x-auto rounded-2xl bg-surface shadow-sm ring-1 ring-border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3">Código</th>
              <th className="px-5 py-3">Nombre</th>
              <th className="px-5 py-3">Instalación</th>
              <th className="px-5 py-3">Área</th>
              <th className="px-5 py-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {filteredDoors.map((door) => (
              <tr key={door.id} className="border-b border-border last:border-0">
                <td className="px-5 py-4 font-mono text-xs text-foreground">{door.code}</td>
                <td className="px-5 py-4 text-foreground">
                  {door.name}
                  {door.locationDescription && (
                    <span className="block text-xs text-muted">{door.locationDescription}</span>
                  )}
                </td>
                <td className="px-5 py-4 text-muted">{facilityName.get(door.facilityId) ?? "Archivada"}</td>
                <td className="px-5 py-4 text-muted">
                  {door.areaId ? areaName.get(door.areaId) ?? "Archivada" : "Sin área"}
                </td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${door.isActive ? "bg-primary-light text-primary-dark" : "bg-accent text-muted"}`}>
                    {door.isActive ? "Activa" : "Inactiva"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredDoors.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-muted">
            No hay puertas que coincidan con los filtros.
          </p>
        )}
      </div>
    </main>
  );
}
