import { NextRequest, NextResponse } from "next/server";

import { canonicalApiRequest, CanonicalApiError } from "@/lib/server/canonical-api";
import { getAdminBffSession } from "@/lib/server/session";

export type AdminAccountSummary = {
  id: string;
  email: string | null;
  username: string | null;
  display_name: string | null;
  role: string;
  contributor_level: number;
  status: string;
  mfa_enabled: boolean;
  created_at: string;
};

export async function GET(request: NextRequest) {
  const session = await getAdminBffSession();
  if (!session) {
    return NextResponse.json(
      { error: { code: "not_authenticated" } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const incoming = request.nextUrl.searchParams;
  const params = new URLSearchParams();
  for (const key of ["query", "role", "status", "limit", "offset"]) {
    const value = incoming.get(key);
    if (value) params.set(key, value);
  }

  try {
    const accounts = await canonicalApiRequest<AdminAccountSummary[]>(
      "/api/v1/admin/accounts?" + params.toString(),
      { accessToken: session.accessToken },
    );
    return NextResponse.json(accounts, {
      headers: { "Cache-Control": "no-store, private" },
    });
  } catch (error) {
    if (error instanceof CanonicalApiError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message, requestId: error.requestId } },
        { status: error.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      { error: { code: "account_directory_unavailable" } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
