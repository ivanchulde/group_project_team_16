/** Small validation/response helpers shared by the v1 Route Handlers. */
import { NextResponse } from "next/server";

export type FieldErrors = Record<string, string>;

export async function readJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value: unknown = await request.json();
    if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
    return value as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function requiredText(body: Record<string, unknown>, field: string): string | null {
  const value = body[field];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function optionalText(body: Record<string, unknown>, field: string): string | null {
  const value = body[field];
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") return "";
  return value.trim();
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function badRequest(message: string, fieldErrors?: FieldErrors) {
  return NextResponse.json({ error: message, fieldErrors }, { status: 400 });
}

export function conflict(message: string, fieldErrors?: FieldErrors) {
  return NextResponse.json({ error: message, fieldErrors }, { status: 409 });
}

export function notFound(message = "Resource not found") {
  return NextResponse.json({ error: message }, { status: 404 });
}

export function unauthorized() {
  return NextResponse.json({ error: "Authentication required" }, { status: 401 });
}
