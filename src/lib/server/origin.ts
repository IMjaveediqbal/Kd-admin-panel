import "server-only";

import { NextRequest } from "next/server";

export function assertSameOrigin(request: NextRequest): void {
  const origin = request.headers.get("origin");
  if (!origin) {
    throw new Error("A same-origin request is required.");
  }
  let suppliedOrigin: string;
  try {
    suppliedOrigin = new URL(origin).origin;
  } catch {
    throw new Error("Request origin is invalid.");
  }
  const expectedOrigin = new URL(request.url).origin;
  if (suppliedOrigin !== expectedOrigin) {
    throw new Error("Cross-origin request rejected.");
  }
}
