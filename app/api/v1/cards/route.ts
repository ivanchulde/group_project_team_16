import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth";
import {
  createCard,
  getCurrentAssignments,
  getCards,
  getEmployeeById,
  isDbError,
} from "@/lib/db";
import { badRequest, conflict, readJsonBody, requiredText, unauthorized } from "@/lib/http";

export async function GET() {
  if (!(await requireApiUser())) return unauthorized();
  const [cards, assignments] = await Promise.all([getCards(), getCurrentAssignments()]);
  const byCard = new Map(assignments.map((assignment) => [assignment.cardId, assignment]));

  return NextResponse.json({
    items: cards.map((card) => ({ ...card, assignment: byCard.get(card.id) ?? null })),
  });
}

export async function POST(request: Request) {
  if (!(await requireApiUser())) return unauthorized();

  const body = await readJsonBody(request);
  if (!body) return badRequest("Invalid JSON body.");

  const cardUid = requiredText(body, "cardUid");
  if (!cardUid) return badRequest("El UID de la tarjeta es obligatorio.", { cardUid: "Requerido." });

  const employeeId = body.employeeId === undefined || body.employeeId === null
    ? null
    : typeof body.employeeId === "string" && body.employeeId.trim()
      ? body.employeeId.trim()
      : "";
  if (employeeId === "") {
    return badRequest("employeeId debe ser un UUID válido o null.", {
      employeeId: "Valor inválido.",
    });
  }

  if (employeeId) {
    const employee = await getEmployeeById(employeeId);
    if (!employee) return badRequest("El empleado no existe.", { employeeId: "No encontrado." });
    if (!employee.isActive) {
      return conflict("No se puede asignar una tarjeta a un empleado inactivo.", {
        employeeId: "Empleado inactivo.",
      });
    }
  }

  try {
    const card = await createCard({ cardUid, employeeId });
    return NextResponse.json({ item: card }, { status: 201 });
  } catch (error) {
    if (isDbError(error, "23505")) {
      return conflict("Ese UID ya está registrado o el empleado ya tiene una tarjeta activa.", {
        cardUid: "Duplicado.",
      });
    }
    throw error;
  }
}
