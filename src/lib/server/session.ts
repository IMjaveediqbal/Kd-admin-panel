import "server-only";

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

export type AdminBffSession = {
  accessToken: string;
  expiresAt: number;
};

const COOKIE_NAME =
  process.env.NODE_ENV === "production" ? "__Host-kda-admin" : "kda-admin-session";

function encryptionKey(): Buffer {
  const configured = process.env.ADMIN_SESSION_ENCRYPTION_KEY;
  if (!configured) {
    throw new Error("ADMIN_SESSION_ENCRYPTION_KEY is not configured.");
  }
  const key = Buffer.from(configured, "base64");
  if (key.length !== 32) {
    throw new Error("ADMIN_SESSION_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  }
  return key;
}

function seal(payload: AdminBffSession): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(".");
}

function unseal(value: string): AdminBffSession | null {
  try {
    const [version, ivValue, tagValue, ciphertextValue, extra] = value.split(".");
    if (version !== "v1" || !ivValue || !tagValue || !ciphertextValue || extra) return null;
    const decipher = createDecipheriv(
      "aes-256-gcm",
      encryptionKey(),
      Buffer.from(ivValue, "base64url"),
    );
    decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(ciphertextValue, "base64url")),
      decipher.final(),
    ]).toString("utf8");
    const payload = JSON.parse(plaintext) as Partial<AdminBffSession>;
    if (
      typeof payload.accessToken !== "string" ||
      payload.accessToken.length < 32 ||
      typeof payload.expiresAt !== "number" ||
      !Number.isFinite(payload.expiresAt) ||
      payload.expiresAt <= Date.now()
    ) {
      return null;
    }
    return { accessToken: payload.accessToken, expiresAt: payload.expiresAt };
  } catch {
    return null;
  }
}

export async function setAdminBffSession(
  accessToken: string,
  expiresAtIso: string,
): Promise<void> {
  const expiresAt = Date.parse(expiresAtIso);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    throw new Error("Canonical API returned an invalid session expiry.");
  }
  const maxAge = Math.floor((expiresAt - Date.now()) / 1000);
  const store = await cookies();
  store.set(COOKIE_NAME, seal({ accessToken, expiresAt }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: new Date(expiresAt),
    maxAge,
  });
}

export async function getAdminBffSession(): Promise<AdminBffSession | null> {
  const store = await cookies();
  const value = store.get(COOKIE_NAME)?.value;
  if (!value) return null;
  const session = unseal(value);
  if (!session) return null;
  return session;
}

export async function clearAdminBffSession(): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: new Date(0),
    maxAge: 0,
  });
}
