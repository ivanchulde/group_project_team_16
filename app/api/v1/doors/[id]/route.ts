import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth";
import {
  deactivateDoor,
  getAreas,
  getDoorById,
  getFacilityById,
  isDbError,
  updateDoor,
} from "@/lib/db";
import {
  badRequest,
  conflict,
  notFound,
  optionalText,
  readJsonBody,
  requiredText,
  unauthorized,
} from "@/lib/http";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();
  const { id } = await context.params;
  const door = await getDoorById(id);
  if (!door) return notFound("Puerta no encontrada.");
  return NextResponse.json({ item: door });
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();
  const { id } = await context.params;
  const door = await getDoorById(id);
  if (!door) return notFound("Puerta no encontrada.");
  if (!door.isActive) return conflict("La puerta está inactiva.");

  const body = await readJsonBody(request);
  if (!body) return badRequest("Invalid JSON body.");
  const code = requiredText(body, "code");
  const name = requiredText(body, "name");
  const facilityId = requiredText(body, "facilityId");
  const locationDescription = optionalText(body, "locationDescription");
  const rawAreaId = body.areaId;
  const areaId = rawAreaId === undefined || rawAreaId === null || rawAreaId === ""
    ? null
    : typeof rawAreaId === "string" ? rawAreaId.trim() : "";

  const fieldErrors: Record<string, string> = {};
  if (!code) fieldErrors.code = "El código es obligatorio.";
  if (!name) fieldErrors.name = "El nombre es obligatorio.";
  if (!facilityId) fieldErrors.facilityId = "La instalación es obligatoria.";
  if (areaId === "") fieldErrors.areaId = "Valor inválido.";
  if (locationDescription === "") fieldErrors.locationDescription = "Valor inválido.";
  if (Object.keys(fieldErrors).length > 0) return badRequest("Datos inválidos.", fieldErrors);

  if (!(await getFacilityById(facilityId as string))) {
    return badRequest("La instalación no existe.", { facilityId: "No encontrada." });
  }
  if (areaId && !(await getAreas(false)).some((area) => area.id === areaId)) {
    return badRequest("El área no existe.", { areaId: "No encontrada." });
  }

  try {
    await updateDoor(id, {
      facilityId: facilityId as string,
      areaId,
      code: code as string,
      name: name as string,
      locationDescription,
    });
    return NextResponse.json({ item: await getDoorById(id) });
  } catch (error) {
    if (isDbError(error, "23505")) {
      return conflict("Ese código ya existe.", { code: "Duplicado." });
    }
    throw error;
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();
  const { id } = await context.params;
  const door = await getDoorById(id);
  if (!door) return notFound("Puerta no encontrada.");
  if (!door.isActive) return conflict("La puerta ya está inactiva.");

  await deactivateDoor(id);
  return NextResponse.json({ ok: true });
}
