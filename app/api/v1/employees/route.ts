import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth";
import { createEmployee, getAreas, getEmployeeById, getEmployees, isDbError } from "@/lib/db";
import {
  badRequest,
  conflict,
  isEmail,
  optionalText,
  readJsonBody,
  requiredText,
  unauthorized,
} from "@/lib/http";
import type { AccessScope } from "@/lib/types";

function readAccessScope(value: unknown): AccessScope | null {
  return value === "area" || value === "all" ? value : null;
}

function readPositiveInt(value: string | null, fallback: number, max: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

export async function GET(request: Request) {
  if (!(await requireApiUser())) return unauthorized();

  const params = new URL(request.url).searchParams;
  const query = (params.get("q") ?? "").trim().toLowerCase();
  const active = params.get("active");
  const page = readPositiveInt(params.get("page"), 1, Number.MAX_SAFE_INTEGER);
  const pageSize = readPositiveInt(params.get("pageSize"), 25, 200);

  let items = await getEmployees(false);
  if (active === "true") items = items.filter((employee) => employee.isActive);
  if (active === "false") items = items.filter((employee) => !employee.isActive);
  if (query) {
    items = items.filter((employee) =>
      [
        employee.fullName,
        employee.employeeNumber,
        employee.email,
        employee.department,
        employee.jobTitle,
      ].some((value) => value?.toLowerCase().includes(query)),
    );
  }

  const total = items.length;
  const offset = (page - 1) * pageSize;

  return NextResponse.json({
    items: items.slice(offset, offset + pageSize),
    total,
    page,
    pageSize,
    totalPages: Math.max(Math.ceil(total / pageSize), 1),
  });
}

export async function POST(request: Request) {
  if (!(await requireApiUser())) return unauthorized();

  const body = await readJsonBody(request);
  if (!body) return badRequest("Invalid JSON body.");

  const employeeNumber = requiredText(body, "employeeNumber");
  const fullName = requiredText(body, "fullName");
  const jobTitle = optionalText(body, "jobTitle");
  const department = optionalText(body, "department");
  const email = optionalText(body, "email");
  const accessScope = readAccessScope(body.accessScope ?? "area");
  const rawAreaId = body.areaId;
  const areaId =
    rawAreaId === undefined || rawAreaId === null || rawAreaId === ""
      ? null
      : typeof rawAreaId === "string"
        ? rawAreaId.trim()
        : "";

  const fieldErrors: Record<string, string> = {};
  if (!employeeNumber) fieldErrors.employeeNumber = "El número de empleado es obligatorio.";
  if (!fullName) fieldErrors.fullName = "El nombre es obligatorio.";
  if (email === "" || (email && !isEmail(email))) fieldErrors.email = "Ingrese un correo válido.";
  if (!accessScope) fieldErrors.accessScope = "Alcance inválido.";
  if (areaId === "") fieldErrors.areaId = "Valor inválido.";
  if (Object.keys(fieldErrors).length > 0) return badRequest("Datos inválidos.", fieldErrors);

  if (areaId && !(await getAreas(false)).some((area) => area.id === areaId)) {
    return badRequest("El área no existe.", { areaId: "No encontrada." });
  }

  try {
    const employee = await createEmployee({
      employeeNumber: employeeNumber as string,
      fullName: fullName as string,
      jobTitle,
      department,
      areaId,
      accessScope: accessScope as AccessScope,
      email: email ? email.toLowerCase() : null,
    });
    return NextResponse.json({ item: await getEmployeeById(employee.id) }, { status: 201 });
  } catch (error) {
    if (isDbError(error, "23505")) {
      return conflict("Ese número de empleado o correo ya está registrado.");
    }
    throw error;
  }
}
