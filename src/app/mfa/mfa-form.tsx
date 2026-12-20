"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Props = { mfaEnabled: boolean };

export default function MfaForm({ mfaEnabled }: Props) {
  const router = useRouter();
  const [stage, setStage] = useState<"idle" | "verify-enrollment" | "recovery" | "step-up">(
    mfaEnabled ? "step-up" : "idle",
  );
  const [secret, setSecret] = useState("");
  const [otpauthUri, setOtpauthUri] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [savedCodes, setSavedCodes] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function post(path: string, body?: unknown) {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result?.error?.message ?? "MFA request failed.");
    return result;
  }

  async function beginEnrollment() {
    setBusy(true);
    setError("");
    try {
      const result = await post("/api/auth/mfa/enroll");
      setSecret(result.secret);
      setOtpauthUri(result.otpauth_uri);
      setStage("verify-enrollment");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not start MFA setup.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyEnrollment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await post("/api/auth/mfa/verify-enrollment", { code });
      setRecoveryCodes(result.recovery_codes);
      setCode("");
      setStage("recovery");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The verification code was rejected.");
    } finally {
      setBusy(false);
    }
  }

  async function stepUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await post("/api/auth/mfa/step-up", { code });
      router.replace("/");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The verification code was rejected.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mfa-panel">
      {!mfaEnabled && stage === "idle" ? (
        <>
          <h2>Secure your administrator account</h2>
          <p>Set up an authenticator app before opening the Admin Panel. Your secret is encrypted before it is stored.</p>
          <button className="primary-button" onClick={beginEnrollment} disabled={busy}>
            {busy ? "Preparing…" : "Set up authenticator"}
          </button>
        </>
      ) : null}

      {stage === "verify-enrollment" ? (
        <>
          <h2>Connect your authenticator</h2>
          <p>Add this account in your authenticator app using the setup key or the provisioning URI.</p>
          <label>Setup key</label>
          <code className="secret-value">{secret}</code>
          <label>Provisioning URI</label>
          <code className="secret-value uri-value">{otpauthUri}</code>
          <form className="auth-form" onSubmit={verifyEnrollment}>
            <label htmlFor="enrollment-code">Six-digit authenticator code</label>
            <input id="enrollment-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} required />
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button className="primary-button" disabled={busy || code.trim().length !== 6}>Verify and enable MFA</button>
          </form>
        </>
      ) : null}

      {stage === "recovery" ? (
        <>
          <h2>Save your recovery codes</h2>
          <p>Each code works once. Store these somewhere private. They will not be shown again.</p>
          <div className="recovery-grid">{recoveryCodes.map((item) => <code key={item}>{item}</code>)}</div>
          <label className="save-confirm">
            <input type="checkbox" checked={savedCodes} onChange={(event) => setSavedCodes(event.target.checked)} />
            I have saved these recovery codes securely.
          </label>
          <button className="primary-button" disabled={!savedCodes} onClick={() => setStage("step-up")}>Continue to Admin Panel verification</button>
        </>
      ) : null}

      {stage === "step-up" ? (
        <>
          <h2>Verify your identity</h2>
          <p>Enter a fresh authenticator code. A recovery code can be used if your authenticator is unavailable.</p>
          <form className="auth-form" onSubmit={stepUp}>
            <label htmlFor="step-up-code">Authenticator or recovery code</label>
            <input id="step-up-code" autoComplete="one-time-code" maxLength={64} value={code} onChange={(event) => setCode(event.target.value)} required />
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <button className="primary-button" disabled={busy || code.trim().length < 6}>
              {busy ? "Verifying…" : "Unlock Admin Panel"}
            </button>
          </form>
        </>
      ) : null}
    </section>
  );
}
