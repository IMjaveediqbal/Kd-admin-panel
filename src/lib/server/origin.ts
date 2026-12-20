import "server-only";

import { NextRequest } from "next/server";

export function assertSameOrigin(request: NextRequest): void {
  const origin = request.headers.get("origin");
  if (!origin) {
    throw new Error("A same-origin request is required.");
  }

  let suppliedOrigin: string;
  let expectedOrigin: string;
  try {
    suppliedOrigin = new URL(origin).origin;
    const configuredPublicOrigin = process.env.ADMIN_PUBLIC_ORIGIN;
    if (process.env.NODE_ENV === "production" && !configuredPublicOrigin) {
      throw new Error("ADMIN_PUBLIC_ORIGIN is not configured.");
    }
    if (configuredPublicOrigin) {
      const configured = new URL(configuredPublicOrigin);
      if (
        configured.pathname !== "/" ||
        configured.search ||
        configured.hash ||
        configured.username ||
        configured.password
      ) {
        throw new Error("ADMIN_PUBLIC_ORIGIN must contain only an origin.");
      }
      expectedOrigin = configured.origin;
    } else {
      expectedOrigin = new URL(request.url).origin;
    }
  } catch {
    throw new Error("Request origin configuration is invalid.");
  }

  if (suppliedOrigin !== expectedOrigin) {
    throw new Error("Cross-origin request rejected.");
  }
}
