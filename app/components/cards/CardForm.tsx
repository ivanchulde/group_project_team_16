"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface CardFormProps {
  cardId: string;
  cardUid: string;
  currentEmployeeId: string | null;
  isActive: boolean;
  employees: { id: string; label: string }[];
}

export function CardForm({
  cardId,
  cardUid,
  currentEmployeeId,
  isActive,
  employees,
}: CardFormProps) {
  const router = useRouter();
  const [uid, setUid] = useState(cardUid);
  const [employeeId, setEmployeeId] = useState(currentEmployeeId ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40";
  const labelClass = "block text-sm font-medium text-foreground";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/v1/cards/${cardId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardUid: uid.trim(),
          employeeId: employeeId || null,
        }),
      });
      const data: { error?: string } = await response.json();
      setMessage(response.ok ? "Cambios guardados." : (data.error ?? "No se pudo guardar."));
      if (response.ok) router.refresh();
    } catch {
      setMessage("No se pudo conectar con el servidor.");
    } finally {
      setBusy(false);
    }
  }

  async function deactivate() {
    if (!window.confirm("¿Desactivar esta tarjeta? No se podrá usar para nuevos accesos.")) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/v1/cards/${cardId}`, { method: "DELETE" });
      const data: { error?: string } = await response.json();
      if (response.ok) {
        router.refresh();
      } else {
        setMessage(data.error ?? "No se pudo desactivar.");
      }
    } catch {
      setMessage("No se pudo conectar con el servidor.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={save} className="space-y-4">
        <div>
          <label className={labelClass} htmlFor="cardUid">
            UID de la tarjeta
          </label>
          <input
            id="cardUid"
            value={uid}
            onChange={(event) => setUid(event.target.value)}
            className={inputClass}
            disabled={!isActive}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="employeeId">
            Empleado asignado
          </label>
          <select
            id="employeeId"
            value={employeeId}
            onChange={(event) => setEmployeeId(event.target.value)}
            className={inputClass}
            disabled={!isActive}
          >
            <option value="">Sin asignar</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-muted">
            Solo se listan empleados activos sin otra tarjeta vigente.
          </p>
        </div>

        <button
          type="submit"
          disabled={busy || !isActive}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Guardando…" : "Guardar cambios"}
        </button>
      </form>

      {isActive && (
        <button
          type="button"
          onClick={deactivate}
          disabled={busy}
          className="rounded-full border border-primary/40 px-5 py-2.5 text-sm font-semibold text-primary-dark transition hover:bg-primary-light disabled:opacity-60"
        >
          Desactivar tarjeta
        </button>
      )}

      {message && <p className="text-sm text-muted" role="status">{message}</p>}
    </div>
  );
}
