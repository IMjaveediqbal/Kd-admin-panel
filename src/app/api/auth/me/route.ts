import { NextResponse } from "next/server";

import { canonicalApiRequest, CanonicalApiError } from "@/lib/server/canonical-api";
import { clearAdminBffSession, getAdminBffSession } from "@/lib/server/session";

type CurrentAccount = {
  account: {
    id: string;
    email: string | null;
    username: string | null;
    display_name: string | null;
    role: string;
    contributor_level: number;
    mfa_enabled: boolean;
  };
  permissions: string[];
};

export async function GET() {
  const session = await getAdminBffSession();
  if (!session) {
    await clearAdminBffSession();
    return NextResponse.json(
      { error: { code: "not_authenticated", message: "Sign in to continue." } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  try {
    const current = await canonicalApiRequest<CurrentAccount>("/api/v1/auth/me", {
      accessToken: session.accessToken,
    });
    return NextResponse.json(current, {
      headers: { "Cache-Control": "no-store, private" },
    });
  } catch (error) {
    if (error instanceof CanonicalApiError) {
      if (error.status === 401) await clearAdminBffSession();
      return NextResponse.json(
        { error: { code: error.code, message: error.message, requestId: error.requestId } },
        { status: error.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      { error: { code: "session_unavailable", message: "Your session could not be verified." } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
