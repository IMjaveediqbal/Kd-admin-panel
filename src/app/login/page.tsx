import Link from "next/link";

import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="brand auth-brand">
          <span className="brand-mark">K</span>
          <div><strong>KDA</strong><small>ADMIN CONSOLE</small></div>
        </div>
        <span className="eyebrow">SHARED KDA ACCOUNT</span>
        <h1>Sign in to your workspace</h1>
        <p className="auth-intro">One account across KDA. Your administrator permissions are checked securely after sign-in.</p>
        <LoginForm />
        <Link className="auth-back" href="/">Back to Admin Panel</Link>
      </section>
    </main>
  );
}
