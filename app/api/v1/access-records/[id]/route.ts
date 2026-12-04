import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth";
import { getAccessRecordById } from "@/lib/db";
import { badRequest, notFound, unauthorized } from "@/lib/http";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();

  const { id } = await context.params;
  const recordId = Number(id);
  if (!Number.isSafeInteger(recordId) || recordId <= 0) {
    return badRequest("Identificador de registro inválido.");
  }

  const record = await getAccessRecordById(recordId);
  if (!record) return notFound("Registro de acceso no encontrado.");

  return NextResponse.json({ item: record });
}
