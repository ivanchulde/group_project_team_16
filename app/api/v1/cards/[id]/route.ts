import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth";
import {
  assignCard,
  deactivateCard,
  getAssignmentHistory,
  getCardById,
  getEmployeeById,
  isDbError,
  unassignCard,
  updateCardUid,
} from "@/lib/db";
import { badRequest, conflict, notFound, readJsonBody, requiredText, unauthorized } from "@/lib/http";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();
  const { id } = await context.params;
  const card = await getCardById(id);
  if (!card) return notFound("Tarjeta no encontrada.");

  return NextResponse.json({
    item: card,
    assignments: await getAssignmentHistory(id),
  });
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();
  const { id } = await context.params;

  const card = await getCardById(id);
  if (!card) return notFound("Tarjeta no encontrada.");
  if (card.status !== "active") {
    return conflict("No se puede modificar una tarjeta inactiva.");
  }

  const body = await readJsonBody(request);
  if (!body) return badRequest("Invalid JSON body.");

  try {
    if (body.cardUid !== undefined) {
      const cardUid = requiredText(body, "cardUid");
      if (!cardUid) return badRequest("El UID no puede estar vacío.", { cardUid: "Requerido." });
      await updateCardUid(id, cardUid);
    }

    if (body.employeeId !== undefined) {
      if (body.employeeId === null) {
        await unassignCard(id);
      } else if (typeof body.employeeId === "string" && body.employeeId.trim()) {
        const employee = await getEmployeeById(body.employeeId.trim());
        if (!employee) return badRequest("El empleado no existe.", { employeeId: "No encontrado." });
        if (!employee.isActive) {
          return conflict("El empleado está inactivo.", { employeeId: "Empleado inactivo." });
        }
        await assignCard({ cardId: id, employeeId: employee.id });
      } else {
        return badRequest("employeeId debe ser un UUID válido o null.", {
          employeeId: "Valor inválido.",
        });
      }
    }

    return NextResponse.json({ item: await getCardById(id) });
  } catch (error) {
    if (isDbError(error, "23505")) {
      return conflict("El UID ya existe o el empleado ya tiene otra tarjeta activa.");
    }
    throw error;
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();
  const { id } = await context.params;
  const card = await getCardById(id);
  if (!card) return notFound("Tarjeta no encontrada.");
  if (card.status !== "active") return conflict("La tarjeta ya está inactiva.");

  await deactivateCard(id);
  return NextResponse.json({ ok: true });
}
