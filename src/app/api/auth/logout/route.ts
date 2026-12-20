import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin } from "@/lib/server/origin";
import { canonicalApiRequest } from "@/lib/server/canonical-api";
import { clearAdminBffSession, getAdminBffSession } from "@/lib/server/session";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
  } catch {
    return NextResponse.json(
      { error: { code: "origin_rejected", message: "Cross-origin request rejected." } },
      { status: 403 },
    );
  }

  const session = await getAdminBffSession();
  if (session) {
    try {
      await canonicalApiRequest<unknown>("/api/v1/auth/logout", {
        method: "POST",
        accessToken: session.accessToken,
      });
    } catch {
      // Clear the local cookie even if the upstream session has already expired.
    }
  }
  await clearAdminBffSession();
  return new NextResponse(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}
