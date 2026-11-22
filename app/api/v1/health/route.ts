import { NextResponse } from "next/server";

import { getDatasetCounts } from "@/lib/db";

/** Sample endpoint that proves the typed Neon layer works against the RRHH dataset. */
export async function GET() {
  try {
    const data = await getDatasetCounts();
    return NextResponse.json({ ok: true, data });
  } catch {
    // Never log the connection string or driver details that may embed it.
    return NextResponse.json(
      { ok: false, error: "Database unavailable" },
      { status: 503 },
    );
  }
}
