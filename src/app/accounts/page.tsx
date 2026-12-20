import Link from "next/link";
import { redirect } from "next/navigation";

import LogoutButton from "@/app/logout-button";
import AccountsManager from "@/app/accounts/accounts-manager";
import { getAdminIdentity } from "@/lib/server/admin-identity";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const identity = await getAdminIdentity();
  if (!identity) redirect("/login");
  if (!identity.permissions.includes("ACCESS_ADMIN_PANEL")) redirect("/mfa");
  if (!identity.permissions.includes("MANAGE_USERS")) redirect("/unauthorized");

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">K</span><div><strong>KDA</strong><small>ADMIN CONSOLE</small></div></div>
        <div className="nav-label">WORKSPACE</div>
        <Link className="nav-item" href="/">Overview</Link>
        <Link className="nav-item active" href="/accounts">Accounts</Link>
        <div className="sidebar-foot"><span className="status-dot" /> MFA-verified account management</div>
      </aside>
      <section className="main">
        <header className="topbar">
          <div><span className="eyebrow">IDENTITY & ACCESS</span><h1>Account management</h1></div>
          <div className="top-actions">
            <span className="role-pill">{identity.account.role.replace("_", " ")}</span>
            <span className="avatar">{(identity.account.display_name ?? "K").slice(0, 1).toUpperCase()}</span>
            <LogoutButton />
          </div>
        </header>
        <section className="welcome accounts-welcome">
          <div><span className="eyebrow">CANONICAL ACCOUNT DIRECTORY</span><h2>One account. Progressive responsibility.</h2><p>Find a KDA account and update its security role. Contributor progression remains separate from access permissions.</p></div>
          <div className="welcome-art" aria-hidden="true"><div className="orb orb-one" /><div className="orb orb-two" /><span>ادارہ</span></div>
        </section>
        <AccountsManager
          actorId={identity.account.id}
          actorRole={identity.account.role}
        />
        <footer>KDA Admin Panel <span>Every role change is audited and revokes the target&apos;s active sessions.</span></footer>
      </section>
    </main>
  );
}
