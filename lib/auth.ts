/**
 * Server-only authentication helpers (issue #5).
 *
 * Password hashing uses scrypt from node:crypto; sessions are signed tokens
 * (`lib/session-token.ts`) backed by a revocable row in `staff_sessions`.
 */
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  createSession,
  deleteSession,
  getSessionUser,
} from "@/lib/db";
import {
  hashToken,
  SESSION_COOKIE,
  sessionExpiryDate,
  signSessionToken,
  verifySessionToken,
} from "@/lib/session-token";
import type { StaffUser } from "@/lib/types";

export { SESSION_COOKIE };

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [algorithm, saltHex, hashHex, ...extra] = stored.split("$");
  if (algorithm !== "scrypt" || !saltHex || !hashHex || extra.length > 0) return false;

  try {
    const salt = Buffer.from(saltHex, "hex");
    const expected = Buffer.from(hashHex, "hex");
    const actual = scryptSync(password, salt, expected.length);
    if (actual.length !== expected.length) return false;
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export async function createSessionForStaff(staffId: string, role: StaffUser["role"]): Promise<string> {
  const token = await signSessionToken(staffId, role);
  const payload = await verifySessionToken(token);
  if (!payload) throw new Error("Failed to sign a valid session token.");

  await createSession({
    staffId,
    tokenHash: hashToken(token),
    expiresAt: sessionExpiryDate(payload),
  });
  return token;
}

/** Authoritative session check: signature, expiry, DB row and active staff flag. */
export const getCurrentUser = cache(async (): Promise<StaffUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const payload = await verifySessionToken(token);
  if (!payload || !token) return null;
  return getSessionUser(hashToken(token));
});

export async function requireUser(): Promise<StaffUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Route handlers must answer 401 instead of redirecting to an HTML page. */
export async function requireApiUser(): Promise<StaffUser | null> {
  return getCurrentUser();
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) await deleteSession(hashToken(token));
  cookieStore.delete(SESSION_COOKIE);
}
