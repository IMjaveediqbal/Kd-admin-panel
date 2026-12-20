import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin } from "@/lib/server/origin";
import { canonicalApiRequest, CanonicalApiError } from "@/lib/server/canonical-api";
import { getAdminBffSession } from "@/lib/server/session";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const session = await getAdminBffSession();
    if (!session) return NextResponse.json({ error: { code: "not_authenticated" } }, { status: 401 });
    const result = await canonicalApiRequest<{
      secret: string;
      otpauth_uri: string;
      expires_in_seconds: number;
    }>("/api/v1/auth/mfa/enroll", { method: "POST", accessToken: session.accessToken });
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    if (error instanceof CanonicalApiError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message } },
        { status: error.status },
      );
    }
    return NextResponse.json({ error: { code: "mfa_enrollment_failed" } }, { status: 403 });
  }
}
