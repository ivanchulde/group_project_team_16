"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface NewCardFormProps {
  employees: { id: string; label: string }[];
}

export function NewCardForm({ employees }: NewCardFormProps) {
  const router = useRouter();
  const [cardUid, setCardUid] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/v1/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardUid: cardUid.trim(), employeeId: employeeId || null }),
      });
      const data: { error?: string } = await response.json();
      if (response.ok) {
        setCardUid("");
        setEmployeeId("");
        setMessage("Tarjeta registrada.");
        router.refresh();
      } else {
        setMessage(data.error ?? "No se pudo registrar la tarjeta.");
      }
    } catch {
      setMessage("No se pudo conectar con el servidor.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 grid gap-4 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border md:grid-cols-[1fr_1fr_auto] md:items-end"
    >
      <div>
        <label className="text-sm font-medium text-foreground" htmlFor="newCardUid">
          UID de la nueva tarjeta
        </label>
        <input
          id="newCardUid"
          value={cardUid}
          onChange={(event) => setCardUid(event.target.value)}
          placeholder="Ej. RFID-RRHH-999"
          className={inputClass}
          required
        />
      </div>
      <div>
        <label className="text-sm font-medium text-foreground" htmlFor="newCardEmployee">
          Asignar a (opcional)
        </label>
        <select
          id="newCardEmployee"
          value={employeeId}
          onChange={(event) => setEmployeeId(event.target.value)}
          className={inputClass}
        >
          <option value="">Sin asignar</option>
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.label}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        disabled={busy}
        className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-60"
      >
        {busy ? "Registrando…" : "Registrar tarjeta"}
      </button>
      {message && <p className="text-sm text-muted md:col-span-3">{message}</p>}
    </form>
  );
}
