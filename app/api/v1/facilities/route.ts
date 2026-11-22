import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth";
import { createFacility, getFacilities, isDbError } from "@/lib/db";
import { badRequest, conflict, readJsonBody, requiredText, unauthorized } from "@/lib/http";
import { optionalText } from "@/lib/http";

export async function GET() {
  if (!(await requireApiUser())) return unauthorized();
  return NextResponse.json({ items: await getFacilities(false) });
}

export async function POST(request: Request) {
  if (!(await requireApiUser())) return unauthorized();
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
    const item = await createFacility({ code: code as string, name: name as string, address });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    if (isDbError(error, "23505")) {
      return conflict("Ese código de instalación ya existe.", { code: "Duplicado." });
    }
    throw error;
  }
}
