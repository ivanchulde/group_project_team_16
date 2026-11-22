/**
 * Signed session tokens shared by `proxy.ts` and the data-access layer.
 *
 * Pure Web Crypto + Buffer code: no Next.js or database imports, so the Proxy
 * can verify a token without a database round trip. Keep this module free of
 * server-only helpers.
 */
import { createHash } from "node:crypto";

import type { UserRole } from "@/lib/types";

export const SESSION_COOKIE = "rfid911_session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

export interface SessionPayload {
  sub: string;
  role: UserRole;
  exp: number;
}

export function sessionExpiryDate(payload: SessionPayload): Date {
  return new Date(payload.exp * 1000);
}

function getSigningKey(): Uint8Array<ArrayBuffer> {
  // AUTH_SECRET is preferred. The database URL is already a server-only secret
  // and is used as a fallback so local development works without extra setup.
  const secret = process.env.AUTH_SECRET ?? process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!secret) {
    throw new Error("AUTH_SECRET (or DATABASE_URL) is required to sign session tokens.");
  }
  return new Uint8Array(new TextEncoder().encode(secret));
}

async function importKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    getSigningKey(),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function encodePart(value: Uint8Array): string {
  return Buffer.from(value).toString("base64url");
}

function decodePart(value: string): Uint8Array<ArrayBuffer> {
  return new Uint8Array(Buffer.from(value, "base64url"));
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= a[index] ^ b[index];
  }
  return diff === 0;
}

export async function signSessionToken(staffId: string, role: UserRole): Promise<string> {
  const payload: SessionPayload = {
    sub: staffId,
    role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const body = encodePart(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await importKey(), Buffer.from(body));
  return `${body}.${encodePart(new Uint8Array(signature))}`;
}

export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  const [body, signaturePart, ...extra] = token.split(".");
  if (!body || !signaturePart || extra.length > 0) return null;

  try {
    const key = await importKey();
    const signature = decodePart(signaturePart);
    const isValid = await crypto.subtle.verify("HMAC", key, signature, Buffer.from(body));
    if (!isValid) return null;

    const parsed: unknown = JSON.parse(Buffer.from(decodePart(body)).toString("utf8"));
    if (typeof parsed !== "object" || parsed === null) return null;

    const payload = parsed as Partial<SessionPayload>;
    if (
      typeof payload.sub !== "string" ||
      (payload.role !== "admin" && payload.role !== "security_staff") ||
      typeof payload.exp !== "number" ||
      !Number.isSafeInteger(payload.exp) ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    // Guard against non-canonical signatures with identical HMAC results.
    const expected = new Uint8Array(
      await crypto.subtle.sign("HMAC", key, Buffer.from(body)),
    );
    return constantTimeEqual(signature, expected)
      ? { sub: payload.sub, role: payload.role, exp: payload.exp }
      : null;
  } catch {
    return null;
  }
}

export function hashToken(token: string): string {
  // Stored in the DB so sessions can be revoked by deleting the row.
  return createHash("sha256").update(token).digest("base64url");
}
