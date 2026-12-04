import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth";
import { getAccessRecordsPage } from "@/lib/db";
import { badRequest, unauthorized } from "@/lib/http";
import type { AccessOutcome } from "@/lib/types";

function readOutcome(value: string | null): AccessOutcome | null {
  return value === "accepted" || value === "rejected" ? value : null;
}

function readPositiveInt(value: string | null, fallback: number, max: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

export async function GET(request: Request) {
  if (!(await requireApiUser())) return unauthorized();

  const params = new URL(request.url).searchParams;
  const rawOutcome = params.get("outcome");
  const outcome = readOutcome(rawOutcome);
  if (rawOutcome && !outcome) return badRequest("outcome inválido.");

  const page = readPositiveInt(params.get("page"), 1, Number.MAX_SAFE_INTEGER);
  const pageSize = readPositiveInt(params.get("pageSize"), 25, 100);
  const from = params.get("from");
  const to = params.get("to");
  for (const [name, value] of [
    ["from", from],
    ["to", to],
  ] as const) {
    if (value && Number.isNaN(new Date(value).getTime())) {
      return badRequest(`${name} debe ser una fecha válida.`);
    }
  }

  const { items, total } = await getAccessRecordsPage({
    outcome,
    employeeId: params.get("employee"),
    cardId: params.get("card"),
    facilityId: params.get("facility"),
    doorId: params.get("door"),
    from,
    to,
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(Math.ceil(total / pageSize), 1),
  });
}
