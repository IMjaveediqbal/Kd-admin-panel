import { NextRequest, NextResponse } from "next/server";

import { assertSameOrigin } from "@/lib/server/origin";
import { canonicalApiRequest, CanonicalApiError } from "@/lib/server/canonical-api";
import { getAdminBffSession } from "@/lib/server/session";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ALLOWED_ROLES = new Set([
  "CONTRIBUTOR",
  "VALIDATOR",
  "EXPERT",
  "RESEARCHER",
  "MODERATOR",
  "DATA_STEWARD",
  "AUDITOR",
  "ADMIN",
]);

type RouteContext = {
  params: Promise<{ accountId: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    assertSameOrigin(request);
  } catch {
    return NextResponse.json(
      { error: { code: "origin_rejected", message: "Cross-origin request rejected." } },
      { status: 403 },
    );
  }

  try {
    const session = await getAdminBffSession();
    if (!session) {
      return NextResponse.json({ error: { code: "not_authenticated" } }, { status: 401 });
    }

    const { accountId } = await context.params;
    if (!UUID_PATTERN.test(accountId)) {
      return NextResponse.json({ error: { code: "invalid_account_id" } }, { status: 400 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: { code: "invalid_role_change" } }, { status: 400 });
    }
    if (!body || typeof body !== "object" || !("role" in body) || !("reason" in body)) {
      return NextResponse.json({ error: { code: "invalid_role_change" } }, { status: 400 });
    }
    const role = body.role;
    const reason = body.reason;
    if (
      typeof role !== "string" ||
      !ALLOWED_ROLES.has(role) ||
      typeof reason !== "string" ||
      reason.trim().length < 5 ||
      reason.trim().length > 1000
    ) {
      return NextResponse.json({ error: { code: "invalid_role_change" } }, { status: 400 });
    }

    const account = await canonicalApiRequest(
      "/api/v1/admin/accounts/" + accountId + "/role",
      {
        method: "PATCH",
        accessToken: session.accessToken,
        body: { role, reason: reason.trim() },
      },
    );
    return NextResponse.json(account, {
      headers: { "Cache-Control": "no-store, private" },
    });
  } catch (error) {
    if (error instanceof CanonicalApiError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message, requestId: error.requestId } },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: { code: "role_change_failed" } },
      { status: 503 },
    );
  }
}
