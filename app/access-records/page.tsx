export const instant = false;

import Link from "next/link";

import { SignOutButton } from "@/app/components/auth/SignOutButton";
import { requireUser } from "@/lib/auth";
import { getAccessRecordsPage, getDoors, getFacilities } from "@/lib/db";
import { accessOutcomeLabel, rejectionReasonLabel } from "@/lib/labels";
import type { AccessOutcome } from "@/lib/types";

const PAGE_SIZE = 25;

interface AccessRecordsPageProps {
  searchParams: Promise<{ outcome?: string; facility?: string; door?: string; page?: string }>;
}

function readOutcome(value: string | undefined): AccessOutcome | undefined {
  return value === "accepted" || value === "rejected" ? value : undefined;
}

function readPage(value: string | undefined): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1;
}

export default async function AccessRecordsPage({ searchParams }: AccessRecordsPageProps) {
  const user = await requireUser();
  const params = await searchParams;
  const outcome = readOutcome(params.outcome);
  const facilityId = params.facility ?? "";
  const doorId = params.door ?? "";
  const page = readPage(params.page);

  const [{ items, total }, facilities, doors] = await Promise.all([
    getAccessRecordsPage({
      outcome,
      facilityId: facilityId || null,
      doorId: doorId || null,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    }),
    getFacilities(false),
    getDoors(false),
  ]);

  const totalPages = Math.max(Math.ceil(total / PAGE_SIZE), 1);
  const inputClass =
    "mt-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40";

  function pageHref(target: number): string {
    const query = new URLSearchParams();
    if (params.outcome) query.set("outcome", params.outcome);
    if (facilityId) query.set("facility", facilityId);
    if (doorId) query.set("door", doorId);
    query.set("page", String(target));
    return `/access-records?${query.toString()}`;
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-primary">
            Historial inmutable
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Registros de acceso
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sesión activa: {user.fullName} · {total} registros
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm font-semibold text-primary-dark hover:underline">
            Inicio
          </Link>
          <SignOutButton />
        </div>
      </div>

      <form
        method="get"
        className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border"
      >
        <div>
          <label className="text-sm font-medium text-foreground" htmlFor="filter-outcome">
            Resultado
          </label>
          <select
            id="filter-outcome"
            name="outcome"
            defaultValue={params.outcome ?? ""}
            className={inputClass}
          >
            <option value="">Todos</option>
            <option value="accepted">Aceptados</option>
            <option value="rejected">Rechazados</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-foreground" htmlFor="filter-facility">
            Instalación
          </label>
          <select
            id="filter-facility"
            name="facility"
            defaultValue={facilityId}
            className={inputClass}
          >
            <option value="">Todas</option>
            {facilities.map((facility) => (
              <option key={facility.id} value={facility.id}>
                {facility.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-foreground" htmlFor="filter-door">
            Puerta
          </label>
          <select id="filter-door" name="door" defaultValue={doorId} className={inputClass}>
            <option value="">Todas</option>
            {doors.map((door) => (
              <option key={door.id} value={door.id}>
                {door.code} · {door.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
        >
          Filtrar
        </button>
        <Link
          href="/access-records"
          className="pb-2 text-sm font-semibold text-primary-dark hover:underline"
        >
          Limpiar
        </Link>
      </form>

      <div className="overflow-x-auto rounded-2xl bg-surface shadow-sm ring-1 ring-border">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3">Fecha</th>
              <th className="px-5 py-3">Empleado</th>
              <th className="px-5 py-3">Tarjeta</th>
              <th className="px-5 py-3">Puerta</th>
              <th className="px-5 py-3">Resultado</th>
              <th className="px-5 py-3">Motivo</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {items.map((record) => (
              <tr key={record.id} className="border-b border-border last:border-0">
                <td className="px-5 py-4 text-muted">
                  {new Date(record.occurredAt).toLocaleString("es-EC")}
                </td>
                <td className="px-5 py-4 text-foreground">
                  {record.employeeNameSnapshot ?? "Desconocido"}
                </td>
                <td className="px-5 py-4 font-mono text-xs text-muted">
                  {record.cardUidSnapshot ?? "—"}
                </td>
                <td className="px-5 py-4 text-muted">
                  <p className="text-foreground">{record.doorCodeSnapshot ?? "—"}</p>
                  <p className="text-xs">{record.facilityNameSnapshot ?? "—"}</p>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      record.outcome === "accepted"
                        ? "bg-chart-green/10 text-chart-green"
                        : "bg-primary-light text-primary-dark"
                    }`}
                  >
                    {accessOutcomeLabel(record.outcome)}
                  </span>
                </td>
                <td className="px-5 py-4 text-muted">
                  {rejectionReasonLabel(record.rejectionReason)}
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    href={`/access-records/${record.id}`}
                    className="font-semibold text-primary-dark hover:underline"
                  >
                    Ver detalle
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-muted">
            No hay registros que coincidan con los filtros.
          </p>
        )}
      </div>

      <nav className="mt-6 flex items-center justify-between gap-4 text-sm" aria-label="Paginación">
        {page > 1 ? (
          <Link href={pageHref(page - 1)} className="font-semibold text-primary-dark hover:underline">
            ← Anterior
          </Link>
        ) : (
          <span className="text-muted">← Anterior</span>
        )}
        <span className="text-muted">
          Página {page} de {totalPages}
        </span>
        {page < totalPages ? (
          <Link href={pageHref(page + 1)} className="font-semibold text-primary-dark hover:underline">
            Siguiente →
          </Link>
        ) : (
          <span className="text-muted">Siguiente →</span>
        )}
      </nav>
    </main>
  );
}
