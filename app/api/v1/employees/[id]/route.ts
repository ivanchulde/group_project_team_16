import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/auth";
import {
  deactivateEmployee,
  getAreas,
  getEmployeeById,
  isDbError,
  updateEmployee,
} from "@/lib/db";
import {
  badRequest,
  conflict,
  isEmail,
  notFound,
  optionalText,
  readJsonBody,
  requiredText,
  unauthorized,
} from "@/lib/http";
import type { AccessScope } from "@/lib/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function readAccessScope(value: unknown): AccessScope | null {
  return value === "area" || value === "all" ? value : null;
}

export async function GET(_request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();

  const { id } = await context.params;
  const employee = await getEmployeeById(id);
  if (!employee) return notFound("Empleado no encontrado.");

  return NextResponse.json({ item: employee });
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();

  const { id } = await context.params;
  const employee = await getEmployeeById(id);
  if (!employee) return notFound("Empleado no encontrado.");
  if (!employee.isActive) return conflict("El empleado está inactivo.");

  const body = await readJsonBody(request);
  if (!body) return badRequest("Invalid JSON body.");

  const employeeNumber =
    body.employeeNumber === undefined ? employee.employeeNumber : requiredText(body, "employeeNumber");
  const fullName = body.fullName === undefined ? employee.fullName : requiredText(body, "fullName");
  const jobTitle = body.jobTitle === undefined ? employee.jobTitle : optionalText(body, "jobTitle");
  const department =
    body.department === undefined ? employee.department : optionalText(body, "department");
  const email = body.email === undefined ? employee.email : optionalText(body, "email");
  const accessScope =
    body.accessScope === undefined ? employee.accessScope : readAccessScope(body.accessScope);

  let areaId: string | null;
  if (body.areaId === undefined) {
    areaId = employee.areaId;
  } else if (body.areaId === null || body.areaId === "") {
    areaId = null;
  } else if (typeof body.areaId === "string") {
    areaId = body.areaId.trim();
  } else {
    return badRequest("areaId debe ser un UUID válido o null.", { areaId: "Valor inválido." });
  }

  const fieldErrors: Record<string, string> = {};
  if (!employeeNumber) fieldErrors.employeeNumber = "El número de empleado es obligatorio.";
  if (!fullName) fieldErrors.fullName = "El nombre es obligatorio.";
  if (email === "" || (email && !isEmail(email))) fieldErrors.email = "Ingrese un correo válido.";
  if (!accessScope) fieldErrors.accessScope = "Alcance inválido.";
  if (Object.keys(fieldErrors).length > 0) return badRequest("Datos inválidos.", fieldErrors);

  if (areaId && !(await getAreas(false)).some((area) => area.id === areaId)) {
    return badRequest("El área no existe.", { areaId: "No encontrada." });
  }

  try {
    const updated = await updateEmployee(id, {
      employeeNumber: employeeNumber as string,
      fullName: fullName as string,
      jobTitle,
      department,
      areaId,
      accessScope: accessScope as AccessScope,
      email: email ? email.toLowerCase() : null,
    });
    if (!updated) return conflict("El empleado ya no está activo.");

    return NextResponse.json({ item: await getEmployeeById(id) });
  } catch (error) {
    if (isDbError(error, "23505")) {
      return conflict("Ese número de empleado o correo ya está registrado.");
    }
    throw error;
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await requireApiUser())) return unauthorized();

  const { id } = await context.params;
  const employee = await getEmployeeById(id);
  if (!employee) return notFound("Empleado no encontrado.");
  if (!employee.isActive) return conflict("El empleado ya está inactivo.");

  await deactivateEmployee(id);
  return NextResponse.json({ ok: true });
}
