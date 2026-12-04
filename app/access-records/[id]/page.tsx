export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";

import { SignOutButton } from "@/app/components/auth/SignOutButton";
import { requireUser } from "@/lib/auth";
import { getAccessRecordById } from "@/lib/db";
import { accessOutcomeLabel, rejectionReasonLabel } from "@/lib/labels";

interface AccessRecordDetailProps {
  params: Promise<{ id: string }>;
}

export default async function AccessRecordDetailPage({ params }: AccessRecordDetailProps) {
  await requireUser();
  const { id } = await params;
  const recordId = Number(id);
  if (!Number.isSafeInteger(recordId) || recordId <= 0) notFound();

  const record = await getAccessRecordById(recordId);
  if (!record) notFound();

  const accepted = record.outcome === "accepted";

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/access-records"
            className="text-sm font-semibold text-primary-dark hover:underline"
          >
            ← Registros de acceso
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Registro #{record.id}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {new Date(record.occurredAt).toLocaleString("es-EC")}
          </p>
        </div>
        <SignOutButton />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Evento</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Resultado</dt>
              <dd>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    accepted
                      ? "bg-chart-green/10 text-chart-green"
                      : "bg-primary-light text-primary-dark"
                  }`}
                >
                  {accessOutcomeLabel(record.outcome)}
                </span>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Motivo</dt>
              <dd className="text-foreground">{rejectionReasonLabel(record.rejectionReason)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Ocurrió</dt>
              <dd className="text-foreground">
                {new Date(record.occurredAt).toLocaleString("es-EC")}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Recibido</dt>
              <dd className="text-foreground">
                {new Date(record.receivedAt).toLocaleString("es-EC")}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Evento UID</dt>
              <dd className="font-mono text-xs text-foreground">{record.eventUid ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Lector</dt>
              <dd className="text-foreground">{record.sourceReader ?? "—"}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Identidades</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Empleado</dt>
              <dd className="text-right text-foreground">
                {record.employeeId ? (
                  <Link
                    href={`/employees/${record.employeeId}`}
                    className="font-semibold text-primary-dark hover:underline"
                  >
                    {record.employeeNameSnapshot ?? record.employeeId}
                  </Link>
                ) : (
                  (record.employeeNameSnapshot ?? "Desconocido")
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Tarjeta</dt>
              <dd className="text-right font-mono text-xs text-foreground">
                {record.cardId ? (
                  <Link
                    href={`/cards/${record.cardId}`}
                    className="font-semibold text-primary-dark hover:underline"
                  >
                    {record.cardUidSnapshot ?? record.cardId}
                  </Link>
                ) : (
                  (record.cardUidSnapshot ?? "Desconocida")
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Puerta</dt>
              <dd className="text-right text-foreground">{record.doorCodeSnapshot ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Instalación</dt>
              <dd className="text-right text-foreground">
                {record.facilityId ? (
                  <Link
                    href={`/facilities/${record.facilityId}`}
                    className="font-semibold text-primary-dark hover:underline"
                  >
                    {record.facilityNameSnapshot ?? record.facilityId}
                  </Link>
                ) : (
                  (record.facilityNameSnapshot ?? "—")
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Registrado por</dt>
              <dd className="font-mono text-xs text-foreground">{record.recordedBy ?? "Sistema"}</dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  );
}
