import { NextResponse } from "next/server";

import { createSessionForStaff, SESSION_COOKIE, verifyPassword } from "@/lib/auth";
import { getStaffAuthByEmail, touchLastLogin } from "@/lib/db";
import { badRequest, unauthorized } from "@/lib/http";

const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid JSON body.");
  }

  const data = body as Record<string, unknown> | null;
  const email = typeof data?.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data?.password === "string" ? data.password : "";
  if (!email || !password) return badRequest("Correo y contraseña son obligatorios.");

  const staff = await getStaffAuthByEmail(email);
  if (!staff || !staff.is_active || !verifyPassword(password, staff.password_hash)) {
    return unauthorized();
  }

  await touchLastLogin(staff.id);
  const token = await createSessionForStaff(staff.id, staff.role);

  const response = NextResponse.json({
    ok: true,
    user: { id: staff.id, email: staff.email, fullName: staff.full_name, role: staff.role },
  });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
  return response;
}
