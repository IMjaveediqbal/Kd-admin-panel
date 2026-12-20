import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="brand auth-brand"><span className="brand-mark">K</span><div><strong>KDA</strong><small>ADMIN CONSOLE</small></div></div>
        <span className="eyebrow">ACCESS CONTROL</span>
        <h1>Administrator access required</h1>
        <p className="auth-intro">Your KDA account can still be used in the contributor workspace. The Admin Panel is available only to accounts promoted to ADMIN or SUPER_ADMIN.</p>
        <Link className="primary-button button-link" href="/login">Sign in with another account</Link>
      </section>
    </main>
  );
}
