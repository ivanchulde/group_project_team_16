"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface DoorValues {
  id: string;
  code: string;
  name: string;
  facilityId: string;
  areaId: string | null;
  locationDescription: string | null;
  isActive: boolean;
}

interface DoorFormProps {
  facilities: { id: string; label: string }[];
  areas: { id: string; label: string }[];
  door?: DoorValues;
}

export function DoorForm({ facilities, areas, door }: DoorFormProps) {
  const router = useRouter();
  const isEdit = Boolean(door);
  const [code, setCode] = useState(door?.code ?? "");
  const [name, setName] = useState(door?.name ?? "");
  const [facilityId, setFacilityId] = useState(door?.facilityId ?? facilities[0]?.id ?? "");
  const [areaId, setAreaId] = useState(door?.areaId ?? "");
  const [locationDescription, setLocationDescription] = useState(door?.locationDescription ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const inputClass =
    "mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/40";
  const labelClass = "text-sm font-medium text-foreground";
  const suffix = door?.id ?? "new";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(isEdit ? `/api/v1/doors/${door?.id}` : "/api/v1/doors", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim(),
          name: name.trim(),
          facilityId,
          areaId: areaId || null,
          locationDescription: locationDescription.trim(),
        }),
      });
      const data: { error?: string } = await response.json();
      if (response.ok) {
        setMessage(isEdit ? "Puerta actualizada." : "Puerta creada.");
        if (!isEdit) {
          setCode("");
          setName("");
          setLocationDescription("");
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
    if (!window.confirm("¿Desactivar esta puerta?")) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/v1/doors/${door?.id}`, { method: "DELETE" });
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
          <label className={labelClass} htmlFor={`door-code-${suffix}`}>Código</label>
          <input id={`door-code-${suffix}`} value={code} onChange={(e) => setCode(e.target.value)} className={inputClass} disabled={isEdit && !door?.isActive} required />
        </div>
        <div>
          <label className={labelClass} htmlFor={`door-name-${suffix}`}>Nombre</label>
          <input id={`door-name-${suffix}`} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} disabled={isEdit && !door?.isActive} required />
        </div>
        <div>
          <label className={labelClass} htmlFor={`door-facility-${suffix}`}>Instalación</label>
          <select id={`door-facility-${suffix}`} value={facilityId} onChange={(e) => setFacilityId(e.target.value)} className={inputClass} disabled={isEdit && !door?.isActive} required>
            <option value="">Seleccione…</option>
            {facilities.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor={`door-area-${suffix}`}>Área</label>
          <select id={`door-area-${suffix}`} value={areaId} onChange={(e) => setAreaId(e.target.value)} className={inputClass} disabled={isEdit && !door?.isActive}>
            <option value="">Sin área</option>
            {areas.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor={`door-location-${suffix}`}>Ubicación</label>
        <input id={`door-location-${suffix}`} value={locationDescription} onChange={(e) => setLocationDescription(e.target.value)} className={inputClass} disabled={isEdit && !door?.isActive} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy || (isEdit && !door?.isActive)} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-60">
          {busy ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear puerta"}
        </button>
        {isEdit && door?.isActive && (
          <button type="button" onClick={deactivate} disabled={busy} className="rounded-full border border-primary/40 px-5 py-2.5 text-sm font-semibold text-primary-dark transition hover:bg-primary-light disabled:opacity-60">
            Desactivar
          </button>
        )}
      </div>
      {message && <p className="text-sm text-muted" role="status">{message}</p>}
    </form>
  );
}
