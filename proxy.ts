/**
 * Next.js 16 Proxy: optimistic session check before protected routes render.
 *
 * This only verifies the signed cookie (no database call). Each Route Handler
 * and Server Component repeats the authoritative check through `lib/auth.ts`.
 */
import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  if (session) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  if (pathname !== "/") loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/employees",
    "/employees/:path*",
    "/cards",
    "/cards/:path*",
    "/facilities",
    "/facilities/:path*",
    "/doors",
    "/doors/:path*",
    "/access-records",
    "/access-records/:path*",
    "/api/v1/employees",
    "/api/v1/employees/:path*",
    "/api/v1/cards",
    "/api/v1/cards/:path*",
    "/api/v1/facilities",
    "/api/v1/facilities/:path*",
    "/api/v1/doors",
    "/api/v1/doors/:path*",
    "/api/v1/access-records",
    "/api/v1/access-records/:path*",
    "/api/v1/access-events",
    "/api/v1/access-events/:path*",
  ],
};
