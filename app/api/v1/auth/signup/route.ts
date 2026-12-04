import { NextResponse } from "next/server";

import { createSessionForStaff, hashPassword, SESSION_COOKIE } from "@/lib/auth";
import { countConfiguredAdmins, createInitialAdmin, isDbError } from "@/lib/db";
import { badRequest, conflict, isEmail, readJsonBody, requiredText } from "@/lib/http";

const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (!body) return badRequest("Invalid JSON body.");

  const fullName = requiredText(body, "fullName");
  const email = requiredText(body, "email");
  const password = typeof body.password === "string" ? body.password : "";

  const fieldErrors: Record<string, string> = {};
  if (!fullName) fieldErrors.fullName = "El nombre es obligatorio.";
  if (!email || !isEmail(email)) fieldErrors.email = "Ingrese un correo válido.";
  if (password.length < 8) fieldErrors.password = "La contraseña debe tener al menos 8 caracteres.";
  if (Object.keys(fieldErrors).length > 0) return badRequest("Datos inválidos.", fieldErrors);

  if ((await countConfiguredAdmins()) > 0) {
    return NextResponse.json(
      { error: "El registro está cerrado: ya existe un administrador." },
      { status: 403 },
    );
  }

  try {
    const admin = await createInitialAdmin({
      email: (email as string).toLowerCase(),
      fullName: fullName as string,
      passwordHash: hashPassword(password),
    });
    if (!admin) {
      return conflict("El registro está cerrado: ya existe un administrador.");
    }

    const token = await createSessionForStaff(admin.id, "admin");

    const response = NextResponse.json({ ok: true }, { status: 201 });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: MAX_AGE_SECONDS,
    });
    return response;
  } catch (error) {
    if (isDbError(error, "23505")) {
      return conflict("Ese correo ya está registrado.", { email: "Correo duplicado." });
    }
    throw error;
  }
}
