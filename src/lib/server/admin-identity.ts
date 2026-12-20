import "server-only";

import { CanonicalApiError, canonicalApiRequest } from "@/lib/server/canonical-api";
import { getAdminBffSession } from "@/lib/server/session";

export type AdminIdentity = {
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

export async function getAdminIdentity(): Promise<AdminIdentity | null> {
  const session = await getAdminBffSession();
  if (!session) return null;
  try {
    return await canonicalApiRequest<AdminIdentity>("/api/v1/auth/me", {
      accessToken: session.accessToken,
    });
  } catch (error) {
    if (error instanceof CanonicalApiError && error.status === 401) return null;
    throw error;
  }
}
