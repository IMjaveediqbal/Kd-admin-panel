"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type LoginResult = {
  account: { role: string; mfa_enabled: boolean };
  permissions: string[];
};

export default function LoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result?.error?.message ?? "Sign-in failed. Check your credentials.");
        return;
      }
      const identity = result as LoginResult;
      setPassword("");
      if (!["ADMIN", "SUPER_ADMIN"].includes(identity.account.role)) {
        router.replace("/unauthorized");
      } else if (!identity.account.mfa_enabled || !identity.permissions.includes("ACCESS_ADMIN_PANEL")) {
        router.replace("/mfa");
      } else {
        router.replace("/");
      }
      router.refresh();
    } catch {
      setError("The sign-in service is temporarily unavailable.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <label htmlFor="identifier">Username or email</label>
      <input
        id="identifier"
        name="identifier"
        autoComplete="username"
        required
        maxLength={320}
        value={identifier}
        onChange={(event) => setIdentifier(event.target.value)}
      />
      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        maxLength={256}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button className="primary-button" type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in securely"}
      </button>
      <p className="form-note">Use your existing KDA account. Administrator access is granted to your account by an authorized administrator; there is no separate staff password.</p>
    </form>
  );
}
