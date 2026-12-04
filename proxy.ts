/**
 * Next.js 16 Proxy: optimistic session check before app routes render.
 *
 * This only verifies the signed cookie (no database call). Each Route Handler
 * and Server Component repeats the authoritative check through `lib/auth.ts`.
 */
import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

const AUTH_PAGES = new Set(["/login", "/signup"]);

function isPublicPath(pathname: string): boolean {
  return (
    AUTH_PAGES.has(pathname) ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/v1/auth/") ||
    pathname === "/api/v1/health" ||
    pathname === "/favicon.ico"
  );
}

/** Public files such as `/logo.png` are served as-is. */
function isAssetPath(pathname: string): boolean {
  return /\.[a-z0-9]+$/i.test(pathname);
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);

  // Signed-in users do not need the login/signup screens.
  if (session && AUTH_PAGES.has(pathname)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (session) return NextResponse.next();

  if (isPublicPath(pathname) || isAssetPath(pathname)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Run on every route except Next.js internals. Auth pages, auth APIs,
  // the health check and public assets are allowed inside `proxy`.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
