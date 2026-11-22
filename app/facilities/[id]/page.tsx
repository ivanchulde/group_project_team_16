export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";

import { SignOutButton } from "@/app/components/auth/SignOutButton";
import { DoorForm } from "@/app/components/forms/DoorForm";
import { FacilityForm } from "@/app/components/forms/FacilityForm";
import { requireUser } from "@/lib/auth";
import { getAreas, getDoorsByFacility, getFacilities, getFacilityById } from "@/lib/db";

export default async function FacilityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const facility = await getFacilityById(id);
  if (!facility) notFound();

  const [doors, facilities, areas] = await Promise.all([
    getDoorsByFacility(id),
    getFacilities(false),
    getAreas(false),
  ]);
  const facilityOptions = facilities.map((item) => ({ id: item.id, label: `${item.code} · ${item.name}` }));
  const areaOptions = areas.map((area) => ({ id: area.id, label: area.name }));
  const areaName = new Map(areas.map((area) => [area.id, area.name]));

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/facilities" className="text-sm font-semibold text-primary-dark hover:underline">
            ← Instalaciones
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {facility.name}
          </h1>
          <p className="mt-1 font-mono text-sm text-muted">{facility.code}</p>
        </div>
        <SignOutButton />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Editar instalación</h2>
          <FacilityForm facility={facility} />
        </section>

        <section className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Puertas de esta instalación</h2>
          {doors.length === 0 ? (
            <p className="mb-6 text-sm text-muted">Todavía no hay puertas registradas.</p>
          ) : (
            <ul className="mb-6 space-y-3 text-sm">
              {doors.map((door) => (
                <li key={door.id} className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-0">
                  <div>
                    <p className="font-mono text-xs text-primary">{door.code}</p>
                    <p className="font-semibold text-foreground">{door.name}</p>
                    <p className="text-xs text-muted">
                      {door.areaId ? areaName.get(door.areaId) ?? "Área archivada" : "Sin área"}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${door.isActive ? "bg-primary-light text-primary-dark" : "bg-accent text-muted"}`}>
                    {door.isActive ? "Activa" : "Inactiva"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Nueva puerta</h2>
        <DoorForm facilities={facilityOptions} areas={areaOptions} />
      </section>
    </main>
  );
}
