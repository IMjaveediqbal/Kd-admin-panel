import { redirect } from "next/navigation";

import { getAdminIdentity } from "@/lib/server/admin-identity";
import MfaForm from "./mfa-form";

export const dynamic = "force-dynamic";

export default async function MfaPage() {
  const identity = await getAdminIdentity();
  if (!identity) redirect("/login");
  if (!["ADMIN", "SUPER_ADMIN"].includes(identity.account.role)) redirect("/unauthorized");
  if (identity.permissions.includes("ACCESS_ADMIN_PANEL")) redirect("/");

  return (
    <main className="auth-shell">
      <section className="auth-card mfa-card">
        <div className="brand auth-brand">
          <span className="brand-mark">K</span>
          <div><strong>KDA</strong><small>ADMIN CONSOLE</small></div>
        </div>
        <span className="eyebrow">ACCOUNT SECURITY</span>
        <h1>Multi-factor verification</h1>
        <p className="auth-intro">Your same KDA account is recognized. Complete MFA to unlock your administrator workspace.</p>
        <MfaForm mfaEnabled={identity.account.mfa_enabled} />
      </section>
    </main>
  );
}
