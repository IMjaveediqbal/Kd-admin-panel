import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin } from "@/lib/server/origin";
import { setAdminBffSession } from "@/lib/server/session";
import { CanonicalApiError, canonicalApiRequest } from "@/lib/server/canonical-api";

type LoginResult = {
  access_token: string;
  expires_at: string;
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

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
  } catch {
    return NextResponse.json(
      { error: { code: "origin_rejected", message: "Cross-origin request rejected." } },
      { status: 403 },
    );
  }

  try {
    const body: unknown = await request.json();
    if (
      !body ||
      typeof body !== "object" ||
      !("identifier" in body) ||
      !("password" in body) ||
      typeof body.identifier !== "string" ||
      typeof body.password !== "string" ||
      body.identifier.trim().length < 3 ||
      body.identifier.length > 320 ||
      body.password.length < 1 ||
      body.password.length > 256
    ) {
      return NextResponse.json(
        { error: { code: "invalid_login_request", message: "Enter your username/email and password." } },
        { status: 400 },
      );
    }

    const result = await canonicalApiRequest<LoginResult>("/api/v1/auth/login", {
      method: "POST",
      body: { identifier: body.identifier.trim(), password: body.password },
    });
    if (!["ADMIN", "SUPER_ADMIN"].includes(result.account.role)) {
      await canonicalApiRequest<unknown>("/api/v1/auth/logout", {
        method: "POST",
        accessToken: result.access_token,
      }).catch(() => undefined);
      return NextResponse.json(
        { error: { code: "admin_access_required", message: "This account does not have Admin Panel access." } },
        { status: 403 },
      );
    }
    try {
      await setAdminBffSession(result.access_token, result.expires_at);
    } catch (error) {
      await canonicalApiRequest<unknown>("/api/v1/auth/logout", {
        method: "POST",
        accessToken: result.access_token,
      }).catch(() => undefined);
      throw error;
    }

    return NextResponse.json(
      { account: result.account, permissions: result.permissions },
      { headers: { "Cache-Control": "no-store, private" } },
    );
  } catch (error) {
    if (error instanceof CanonicalApiError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message, requestId: error.requestId } },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: { code: "login_unavailable", message: "Sign-in could not be completed." } },
      { status: 503 },
    );
  }
}
