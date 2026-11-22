"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface FacilityValues {
  id: string;
  code: string;
  name: string;
  address: string | null;
  isActive: boolean;
}

export function FacilityForm({ facility }: { facility?: FacilityValues }) {
  const router = useRouter();
  const isEdit = Boolean(facility);
  const [code, setCode] = useState(facility?.code ?? "");
  const [name, setName] = useState(facility?.name ?? "");
  const [address, setAddress] = useState(facility?.address ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(
        isEdit ? `/api/v1/facilities/${facility?.id}` : "/api/v1/facilities",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: code.trim(), name: name.trim(), address: address.trim() }),
        },
      );
      const data: { error?: string } = await response.json();
      if (response.ok) {
        setMessage(isEdit ? "Instalación actualizada." : "Instalación creada.");
        if (!isEdit) {
          setCode("");
          setName("");
          setAddress("");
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
    if (!window.confirm("¿Desactivar esta instalación?")) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/v1/facilities/${facility?.id}`, { method: "DELETE" });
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
      <div>
        <label className="text-sm font-medium text-foreground" htmlFor={`facility-code-${facility?.id ?? "new"}`}>
          Código
        </label>
        <input
          id={`facility-code-${facility?.id ?? "new"}`}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className={inputClass}
          disabled={isEdit && !facility?.isActive}
          required
        />
      </div>
      <div>
        <label className="text-sm font-medium text-foreground" htmlFor={`facility-name-${facility?.id ?? "new"}`}>
          Nombre
        </label>
        <input
          id={`facility-name-${facility?.id ?? "new"}`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
          disabled={isEdit && !facility?.isActive}
          required
        />
      </div>
      <div>
        <label className="text-sm font-medium text-foreground" htmlFor={`facility-address-${facility?.id ?? "new"}`}>
          Dirección
        </label>
        <input
          id={`facility-address-${facility?.id ?? "new"}`}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          className={inputClass}
          disabled={isEdit && !facility?.isActive}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy || (isEdit && !facility?.isActive)}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-60"
        >
          {busy ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear instalación"}
        </button>
        {isEdit && facility?.isActive && (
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
      {message && <p className="text-sm text-muted" role="status">{message}</p>}
    </form>
  );
}
