export const instant = false;

import Link from "next/link";

import { EmployeeForm } from "@/app/components/forms/EmployeeForm";
import { requireUser } from "@/lib/auth";
import { getAreas, getEmployees } from "@/lib/db";

interface EmployeesPageProps {
  searchParams: Promise<{ q?: string; active?: string; page?: string }>;
}

const recordsPerPage = 10

export default async function EmployeesPage({
  searchParams,
}: EmployeesPageProps) {
  const user = await requireUser();
  const { q = "", active = "", page = "" } = await searchParams;

  const [employees, areas] = await Promise.all([
    getEmployees(false),
    getAreas(false),
  ]);

  const term = q.trim().toLowerCase();
  const filtered = employees.filter((employee) => {
    if (active === "true" && !employee.isActive) return false;
    if (active === "false" && employee.isActive) return false;
    if (!term) return true;
    return [
      employee.fullName,
      employee.employeeNumber,
      employee.email,
      employee.department,
      employee.jobTitle,
    ].some((value) => value?.toLowerCase().includes(term));
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / recordsPerPage));
  const requestedPage = Number(page);
  const currentPage =
    Number.isInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, totalPages)
      : 1;

  const startIndex = (currentPage - 1) * recordsPerPage;
  const paginatedEmployees = filtered.slice(
    startIndex,
    startIndex + recordsPerPage,
  );
  const firstRecord = filtered.length === 0 ? 0 : startIndex + 1;
  const lastRecord = Math.min(startIndex + recordsPerPage, filtered.length);

  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (active) params.set("active", active);
    params.set("page", String(targetPage));
    return `/employees?${params.toString()}`;
  }

  const areaOptions = areas.map((area) => ({ id: area.id, label: area.name }));
  const inputClass =
    "mt-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40";

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-primary">
            Personal
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Empleados
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sesión activa: {user.fullName} · Mostrando {firstRecord}–
            {lastRecord} de {filtered.length} empleados
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-sm font-semibold text-primary-dark hover:underline"
          >
            Inicio
          </Link>
        </div>
      </div>

      <form
        method="get"
        className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border"
      >
        <div className="min-w-56 flex-1">
          <label
            className="text-sm font-medium text-foreground"
            htmlFor="filter-q"
          >
            Buscar
          </label>
          <input
            id="filter-q"
            name="q"
            defaultValue={q}
            placeholder="Nombre, número, correo…"
            className={`${inputClass} w-full`}
          />
        </div>
        <div>
          <label
            className="text-sm font-medium text-foreground"
            htmlFor="filter-active"
          >
            Estado
          </label>
          <select
            id="filter-active"
            name="active"
            defaultValue={active}
            className={inputClass}
          >
            <option value="">Todos</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </select>
        </div>
        <button
          type="submit"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
        >
          Filtrar
        </button>
        <Link
          href="/employees"
          className="pb-2 text-sm font-semibold text-primary-dark hover:underline"
        >
          Limpiar
        </Link>
      </form>

      <section className="mb-6 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border">
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          Nuevo empleado
        </h2>
        <EmployeeForm areas={areaOptions} />
      </section>

      <div className="overflow-x-auto rounded-2xl bg-surface shadow-sm ring-1 ring-border">
        <table className="w-full min-w-[840px] text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3">Número</th>
              <th className="px-5 py-3">Empleado</th>
              <th className="px-5 py-3">Área</th>
              <th className="px-5 py-3">Alcance</th>
              <th className="px-5 py-3">Estado</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {paginatedEmployees.map((employee) => (
              <tr
                key={employee.id}
                className="border-b border-border last:border-0"
              >
                <td className="px-5 py-4 font-mono text-xs text-foreground">
                  {employee.employeeNumber}
                </td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-foreground">
                    {employee.fullName}
                  </p>
                  <p className="text-xs text-muted">
                    {[employee.jobTitle, employee.department]
                      .filter(Boolean)
                      .join(" · ") || "Sin cargo"}
                  </p>
                </td>
                <td className="px-5 py-4 text-muted">
                  {employee.area?.name ?? "Sin área"}
                </td>
                <td className="px-5 py-4 text-muted">
                  {employee.accessScope === "all"
                    ? "Todas las áreas"
                    : "Solo su área"}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      employee.isActive
                        ? "bg-primary-light text-primary-dark"
                        : "bg-accent text-muted"
                    }`}
                  >
                    {employee.isActive ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    href={`/employees/${employee.id}`}
                    className="font-semibold text-primary-dark hover:underline"
                  >
                    Ver detalle
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-muted">
            No hay empleados que coincidan con los filtros.
          </p>
        )}
        <nav
          aria-label="Paginación de empleados"
          className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-surface px-5 py-4 shadow-sm ring-1 ring-border"
        >
          <span className="text-sm text-muted">
            Página {currentPage} de {totalPages}
          </span>

          <div className="flex items-center gap-2">
            {currentPage > 1 ? (
              <Link
                href={pageHref(currentPage - 1)}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-primary-dark transition hover:bg-primary-light"
              >
                Anterior
              </Link>
            ) : (
              <span className="cursor-not-allowed rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted opacity-50">
                Anterior
              </span>
            )}

            {currentPage < totalPages ? (
              <Link
                href={pageHref(currentPage + 1)}
                className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                Siguiente
              </Link>
            ) : (
              <span className="cursor-not-allowed rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white opacity-50">
                Siguiente
              </span>
            )}
          </div>
        </nav>
      </div>
    </main>
  );
}
