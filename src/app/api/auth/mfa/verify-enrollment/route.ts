import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin } from "@/lib/server/origin";
import { canonicalApiRequest, CanonicalApiError } from "@/lib/server/canonical-api";
import { getAdminBffSession } from "@/lib/server/session";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const session = await getAdminBffSession();
    if (!session) return NextResponse.json({ error: { code: "not_authenticated" } }, { status: 401 });
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || !("code" in body) || typeof body.code !== "string") {
      return NextResponse.json({ error: { code: "invalid_mfa_code" } }, { status: 400 });
    }
    const result = await canonicalApiRequest<{ enabled: boolean; recovery_codes: string[] }>(
      "/api/v1/auth/mfa/verify-enrollment",
      { method: "POST", accessToken: session.accessToken, body: { code: body.code } },
    );
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    if (error instanceof CanonicalApiError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message } },
        { status: error.status },
      );
    }
    return NextResponse.json({ error: { code: "mfa_verification_failed" } }, { status: 403 });
  }
}
