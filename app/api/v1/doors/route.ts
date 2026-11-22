import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth";
import {
  createDoor,
  getAreas,
  getFacilityById,
  getDoors,
  isDbError,
} from "@/lib/db";
import {
  badRequest,
  conflict,
  optionalText,
  readJsonBody,
  requiredText,
  unauthorized,
} from "@/lib/http";

export async function GET(request: Request) {
  if (!(await requireApiUser())) return unauthorized();

  const params = new URL(request.url).searchParams;
  const facilityId = params.get("facility") ?? "";
  const areaId = params.get("area") ?? "";
  const active = params.get("active");

  let items = await getDoors(false);
  if (facilityId) items = items.filter((door) => door.facilityId === facilityId);
  if (areaId) items = items.filter((door) => door.areaId === areaId);
  if (active === "true") items = items.filter((door) => door.isActive);
  if (active === "false") items = items.filter((door) => !door.isActive);

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  if (!(await requireApiUser())) return unauthorized();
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
    const item = await createDoor({
      facilityId: facilityId as string,
      areaId,
      code: code as string,
      name: name as string,
      locationDescription,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    if (isDbError(error, "23505")) {
      return conflict("Ese código de puerta ya existe.", { code: "Duplicado." });
    }
    throw error;
  }
}
