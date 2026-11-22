import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth";
import {
  deactivateFacility,
  getDoorsByFacility,
  getFacilityById,
  isDbError,
  updateFacility,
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
  const facility = await getFacilityById(id);
  if (!facility) return notFound("Instalación no encontrada.");
  return NextResponse.json({ item: facility, doors: await getDoorsByFacility(id) });
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();
  const { id } = await context.params;
  const facility = await getFacilityById(id);
  if (!facility) return notFound("Instalación no encontrada.");
  if (!facility.isActive) return conflict("La instalación está inactiva.");

  const body = await readJsonBody(request);
  if (!body) return badRequest("Invalid JSON body.");
  const code = requiredText(body, "code");
  const name = requiredText(body, "name");
  const address = optionalText(body, "address");
  const fieldErrors: Record<string, string> = {};
  if (!code) fieldErrors.code = "El código es obligatorio.";
  if (!name) fieldErrors.name = "El nombre es obligatorio.";
  if (address === "") fieldErrors.address = "Valor inválido.";
  if (Object.keys(fieldErrors).length > 0) return badRequest("Datos inválidos.", fieldErrors);

  try {
    await updateFacility(id, { code: code as string, name: name as string, address });
    return NextResponse.json({ item: await getFacilityById(id) });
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
  const facility = await getFacilityById(id);
  if (!facility) return notFound("Instalación no encontrada.");
  if (!facility.isActive) return conflict("La instalación ya está inactiva.");

  await deactivateFacility(id);
  return NextResponse.json({ ok: true });
}
