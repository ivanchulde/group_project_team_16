export const instant = false;

import Link from "next/link";

import { SignOutButton } from "@/app/components/auth/SignOutButton";
import { FacilityForm } from "@/app/components/forms/FacilityForm";
import { requireUser } from "@/lib/auth";
import { getFacilities } from "@/lib/db";

export default async function FacilitiesPage() {
  const user = await requireUser();
  const facilities = await getFacilities(false);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-primary">
            Recintos
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Instalaciones
          </h1>
          <p className="mt-2 text-sm text-muted">Sesión activa: {user.fullName}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/doors" className="text-sm font-semibold text-primary-dark hover:underline">
            Ver puertas
          </Link>
          <Link href="/" className="text-sm font-semibold text-primary-dark hover:underline">
            Inicio
          </Link>
          <SignOutButton />
        </div>
      </div>

      <section className="mb-6 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
        <h2 className="mb-4 text-lg font-semibold text-foreground">Nueva instalación</h2>
        <FacilityForm />
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {facilities.map((facility) => (
          <Link
            key={facility.id}
            href={`/facilities/${facility.id}`}
            className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-primary">{facility.code}</p>
                <h2 className="mt-1 text-lg font-semibold text-foreground">{facility.name}</h2>
                <p className="mt-1 text-sm text-muted">{facility.address ?? "Sin dirección"}</p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  facility.isActive ? "bg-primary-light text-primary-dark" : "bg-accent text-muted"
                }`}
              >
                {facility.isActive ? "Activa" : "Inactiva"}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
