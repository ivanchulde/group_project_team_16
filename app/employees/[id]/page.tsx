export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";

import { SignOutButton } from "@/app/components/auth/SignOutButton";
import { EmployeeForm } from "@/app/components/forms/EmployeeForm";
import { requireUser } from "@/lib/auth";
import { getAreas, getCards, getCurrentAssignments, getEmployeeById } from "@/lib/db";

interface EmployeeDetailProps {
  params: Promise<{ id: string }>;
}

export default async function EmployeeDetailPage({ params }: EmployeeDetailProps) {
  await requireUser();
  const { id } = await params;
  const employee = await getEmployeeById(id);
  if (!employee) notFound();

  const [areas, assignments, cards] = await Promise.all([
    getAreas(false),
    getCurrentAssignments(),
    getCards(),
  ]);
  const areaOptions = areas.map((area) => ({ id: area.id, label: area.name }));
  const currentAssignment = assignments.find((assignment) => assignment.employeeId === id) ?? null;
  const currentCard = currentAssignment
    ? cards.find((card) => card.id === currentAssignment.cardId) ?? null
    : null;

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/employees" className="text-sm font-semibold text-primary-dark hover:underline">
            ← Empleados
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {employee.fullName}
          </h1>
          <p className="mt-1 font-mono text-sm text-muted">{employee.employeeNumber}</p>
        </div>
        <SignOutButton />
      </div>

      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Información del empleado</h2>
          <EmployeeForm areas={areaOptions} employee={employee} />
        </section>

        <section className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Estado y credencial</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Estado</dt>
              <dd className="font-semibold text-foreground">
                {employee.isActive ? "Activo" : "Inactivo"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Área</dt>
              <dd className="text-foreground">{employee.area?.name ?? "Sin área"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Alcance</dt>
              <dd className="text-foreground">
                {employee.accessScope === "all" ? "Todas las áreas" : "Solo su área"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Alta</dt>
              <dd className="text-foreground">
                {new Date(employee.createdAt).toLocaleDateString("es-EC")}
              </dd>
            </div>
            {employee.deactivatedAt && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Baja</dt>
                <dd className="text-foreground">
                  {new Date(employee.deactivatedAt).toLocaleDateString("es-EC")}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-6 border-t border-border pt-5">
            <h3 className="text-sm font-semibold text-foreground">Tarjeta RFID asignada</h3>
            {currentCard ? (
              <Link
                href={`/cards/${currentCard.id}`}
                className="mt-2 inline-block font-mono text-sm font-semibold text-primary-dark hover:underline"
              >
                {currentCard.cardUid}
              </Link>
            ) : (
              <p className="mt-2 text-sm text-muted">Sin tarjeta vigente.</p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
