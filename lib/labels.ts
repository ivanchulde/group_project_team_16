import type { AccessOutcome, RejectionReason } from "@/lib/types";

const rejectionLabels: Record<RejectionReason, string> = {
  unknown_card: "Tarjeta desconocida",
  inactive_card: "Tarjeta inactiva",
  unassigned_card: "Tarjeta sin asignar",
  inactive_employee: "Empleado inactivo",
  inactive_door: "Puerta inactiva",
  invalid_timestamp: "Fecha inválida",
  duplicate_event: "Evento duplicado",
  area_denied: "Acceso fuera del área",
  other: "Otro motivo",
};

export function rejectionReasonLabel(reason: RejectionReason | null): string {
  return reason ? rejectionLabels[reason] : "—";
}

export function accessOutcomeLabel(outcome: AccessOutcome): string {
  return outcome === "accepted" ? "Aceptado" : "Rechazado";
}
