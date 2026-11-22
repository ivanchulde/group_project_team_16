export const instant = false;

import Link from "next/link";

import { SignOutButton } from "@/app/components/auth/SignOutButton";
import { NewCardForm } from "@/app/components/cards/NewCardForm";
import { requireUser } from "@/lib/auth";
import { getCurrentAssignments, getCards, getEmployees } from "@/lib/db";

export default async function CardsPage() {
  const user = await requireUser();
  const [cards, assignments, employees] = await Promise.all([
    getCards(),
    getCurrentAssignments(),
    getEmployees(),
  ]);
  const assignedByCard = new Map(assignments.map((assignment) => [assignment.cardId, assignment]));
  const assignedEmployeeIds = new Set(assignments.map((assignment) => assignment.employeeId));
  const availableEmployees = employees
    .filter((employee) => !assignedEmployeeIds.has(employee.id))
    .map((employee) => ({
      id: employee.id,
      label: `${employee.fullName} · ${employee.employeeNumber}`,
    }));

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-primary">
            Credenciales
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Tarjetas RFID
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sesión activa: {user.fullName} · {cards.length} tarjetas registradas
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm font-semibold text-primary-dark hover:underline">
            Inicio
          </Link>
          <SignOutButton />
        </div>
      </div>

      <NewCardForm employees={availableEmployees} />

      <div className="overflow-x-auto rounded-2xl bg-surface shadow-sm ring-1 ring-border">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3">UID</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-5 py-3">Empleado asignado</th>
              <th className="px-5 py-3">Emitida</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {cards.map((card) => {
              const assignment = assignedByCard.get(card.id);
              return (
                <tr key={card.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-4 font-mono text-xs text-foreground">{card.cardUid}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        card.status === "active"
                          ? "bg-primary-light text-primary-dark"
                          : "bg-accent text-muted"
                      }`}
                    >
                      {card.status === "active" ? "Activa" : card.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-muted">
                    {assignment?.employee.fullName ?? "Sin asignar"}
                  </td>
                  <td className="px-5 py-4 text-muted">
                    {new Date(card.issuedAt).toLocaleDateString("es-EC")}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/cards/${card.id}`}
                      className="font-semibold text-primary-dark hover:underline"
                    >
                      Ver detalle
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
