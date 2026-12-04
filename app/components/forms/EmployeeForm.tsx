"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import type { AccessScope } from "@/lib/types";

interface EmployeeValues {
  id: string;
  employeeNumber: string;
  fullName: string;
  jobTitle: string | null;
  department: string | null;
  areaId: string | null;
  accessScope: AccessScope;
  email: string | null;
  isActive: boolean;
}

interface EmployeeFormProps {
  areas: { id: string; label: string }[];
  employee?: EmployeeValues;
}

export function EmployeeForm({ areas, employee }: EmployeeFormProps) {
  const router = useRouter();
  const isEdit = Boolean(employee);
  const isInactive = isEdit && !employee?.isActive;
  const suffix = employee?.id ?? "new";

  const [employeeNumber, setEmployeeNumber] = useState(employee?.employeeNumber ?? "");
  const [fullName, setFullName] = useState(employee?.fullName ?? "");
  const [jobTitle, setJobTitle] = useState(employee?.jobTitle ?? "");
  const [department, setDepartment] = useState(employee?.department ?? "");
  const [areaId, setAreaId] = useState(employee?.areaId ?? "");
  const [accessScope, setAccessScope] = useState<AccessScope>(employee?.accessScope ?? "area");
  const [email, setEmail] = useState(employee?.email ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40";
  const labelClass = "text-sm font-medium text-foreground";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(
        isEdit ? `/api/v1/employees/${employee?.id}` : "/api/v1/employees",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            employeeNumber: employeeNumber.trim(),
            fullName: fullName.trim(),
            jobTitle: jobTitle.trim(),
            department: department.trim(),
            areaId: areaId || null,
            accessScope,
            email: email.trim(),
          }),
        },
      );
      const data: { error?: string } = await response.json();
      if (response.ok) {
        setMessage(isEdit ? "Empleado actualizado." : "Empleado creado.");
        if (!isEdit) {
          setEmployeeNumber("");
          setFullName("");
          setJobTitle("");
          setDepartment("");
          setAreaId("");
          setAccessScope("area");
          setEmail("");
        }
        router.refresh();
      } else {
        setMessage(data.error ?? "No se pudo guardar.");
      }
    } catch {
      setMessage("No se pudo conectar con el servidor.");
    } finally {
      setBusy(false);
    }
  }

  async function deactivate() {
    if (!window.confirm("¿Desactivar este empleado? También se liberará su tarjeta asignada.")) {
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`/api/v1/employees/${employee?.id}`, { method: "DELETE" });
      if (response.ok) router.refresh();
      else setMessage("No se pudo desactivar.");
    } catch {
      setMessage("No se pudo conectar con el servidor.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor={`employee-number-${suffix}`}>
            Número de empleado
          </label>
          <input
            id={`employee-number-${suffix}`}
            value={employeeNumber}
            onChange={(event) => setEmployeeNumber(event.target.value)}
            className={inputClass}
            disabled={isInactive}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`employee-name-${suffix}`}>
            Nombre completo
          </label>
          <input
            id={`employee-name-${suffix}`}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className={inputClass}
            disabled={isInactive}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`employee-job-${suffix}`}>
            Cargo
          </label>
          <input
            id={`employee-job-${suffix}`}
            value={jobTitle}
            onChange={(event) => setJobTitle(event.target.value)}
            className={inputClass}
            disabled={isInactive}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`employee-department-${suffix}`}>
            Departamento
          </label>
          <input
            id={`employee-department-${suffix}`}
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className={inputClass}
            disabled={isInactive}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor={`employee-area-${suffix}`}>
            Área
          </label>
          <select
            id={`employee-area-${suffix}`}
            value={areaId}
            onChange={(event) => setAreaId(event.target.value)}
            className={inputClass}
            disabled={isInactive}
          >
            <option value="">Sin área</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor={`employee-scope-${suffix}`}>
            Alcance de acceso
          </label>
          <select
            id={`employee-scope-${suffix}`}
            value={accessScope}
            onChange={(event) => setAccessScope(event.target.value as AccessScope)}
            className={inputClass}
            disabled={isInactive}
          >
            <option value="area">Solo su área</option>
            <option value="all">Todas las áreas</option>
          </select>
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor={`employee-email-${suffix}`}>
          Correo electrónico
        </label>
        <input
          id={`employee-email-${suffix}`}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClass}
          disabled={isInactive}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy || isInactive}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-60"
        >
          {busy ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear empleado"}
        </button>
        {isEdit && employee?.isActive && (
          <button
            type="button"
            onClick={deactivate}
            disabled={busy}
            className="rounded-full border border-primary/40 px-5 py-2.5 text-sm font-semibold text-primary-dark transition hover:bg-primary-light disabled:opacity-60"
          >
            Desactivar
          </button>
        )}
      </div>
      {message && (
        <p className="text-sm text-muted" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
