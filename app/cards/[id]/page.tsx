export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";

import { SignOutButton } from "@/app/components/auth/SignOutButton";
import { CardForm } from "@/app/components/cards/CardForm";
import { requireUser } from "@/lib/auth";
import {
  getAssignmentHistory,
  getCardById,
  getCurrentAssignments,
  getEmployees,
} from "@/lib/db";

interface CardDetailProps {
  params: Promise<{ id: string }>;
}

export default async function CardDetailPage({ params }: CardDetailProps) {
  await requireUser();
  const { id } = await params;
  const card = await getCardById(id);
  if (!card) notFound();

  const [history, currentAssignments, employees] = await Promise.all([
    getAssignmentHistory(id),
    getCurrentAssignments(),
    getEmployees(),
  ]);
  const current = history.find((assignment) => assignment.unassignedAt === null) ?? null;
  const assignedEmployeeIds = new Set(currentAssignments.map((assignment) => assignment.employeeId));

  const availableEmployees = employees
    .filter((employee) => employee.id === current?.employeeId || !assignedEmployeeIds.has(employee.id))
    .map((employee) => ({ id: employee.id, label: `${employee.fullName} · ${employee.employeeNumber}` }));

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/cards" className="text-sm font-semibold text-primary-dark hover:underline">
            ← Tarjetas RFID
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Detalle de tarjeta
          </h1>
          <p className="mt-1 font-mono text-sm text-muted">{card.cardUid}</p>
        </div>
        <SignOutButton />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Información y asignación</h2>
          <dl className="mb-6 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Estado</dt>
              <dd className="font-semibold text-foreground">{card.status}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Emitida</dt>
              <dd className="text-foreground">{new Date(card.issuedAt).toLocaleString("es-EC")}</dd>
            </div>
          </dl>
          <CardForm
            cardId={card.id}
            cardUid={card.cardUid}
            currentEmployeeId={current?.employeeId ?? null}
            isActive={card.status === "active"}
            employees={availableEmployees}
          />
        </section>

        <section className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Historial de asignación</h2>
          {history.length === 0 ? (
            <p className="text-sm text-muted">Esta tarjeta aún no ha sido asignada.</p>
          ) : (
            <ol className="space-y-4 text-sm">
              {history.map((assignment) => (
                <li key={assignment.id} className="border-l-2 border-primary-light pl-4">
                  <p className="font-semibold text-foreground">{assignment.employee.fullName}</p>
                  <p className="text-xs text-muted">
                    {new Date(assignment.assignedAt).toLocaleString("es-EC")} —{" "}
                    {assignment.unassignedAt
                      ? new Date(assignment.unassignedAt).toLocaleString("es-EC")
                      : "vigente"}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </main>
  );
}
