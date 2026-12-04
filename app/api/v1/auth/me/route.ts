import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";

/**
 * GET /api/v1/auth/me
 *
 * Returns the authenticated user's profile or a 401 status.
 * Used by the client-side AuthProvider to hydrate session state.
 */
export async function GET() {
  const user = await getCurrentUser();
  const headers = { "Cache-Control": "no-store" };

  if (!user) {
    return NextResponse.json({ user: null }, { status: 401, headers });
  }

  return NextResponse.json(
    {
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    },
    { headers },
  );
}
