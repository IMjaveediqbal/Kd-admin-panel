const modules = [
  ["Contributors", "Accounts, profiles and access lifecycle"],
  ["Dataset", "Source records, provenance and curated revisions"],
  ["Validation", "Review queues, decisions and quality control"],
  ["Sync operations", "Queue health, retries and failure investigation"],
  ["Storage integrity", "Media verification, checksums and retention"],
  ["Analytics & exports", "Governed statistics and dataset releases"],
  ["Audit log", "Administrative and security activity"],
  ["Settings", "Admin roles, policies and platform configuration"]
];

export default function DashboardPage() {
  const apiConfigured = Boolean(process.env.NEXT_PUBLIC_KDA_API_BASE_URL);

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">K</span><div><strong>KDA</strong><small>ADMIN CONSOLE</small></div></div>
        <div className="nav-label">WORKSPACE</div>
        <a className="nav-item active" href="#overview">Overview</a>
        {modules.map(([name]) => <a className="nav-item" href="#modules" key={name}>{name}</a>)}
        <div className="sidebar-foot"><span className="status-dot" /> Secure workspace foundation</div>
      </aside>

      <section className="main">
        <header className="topbar">
          <div><span className="eyebrow">KH​​OWAR DATASET PLATFORM</span><h1>Platform overview</h1></div>
          <div className="top-actions"><span className="role-pill">ADMIN CONSOLE</span><span className="avatar">K</span></div>
        </header>

        <section className="welcome" id="overview">
          <div><span className="eyebrow">CONTROL CENTER</span><h2>Preserving Khowar. Building knowledge.</h2><p>A unified operational workspace for dataset governance, contributor support and reliable synchronization.</p></div>
          <div className="welcome-art" aria-hidden="true"><div className="orb orb-one" /><div className="orb orb-two" /><span>خوار</span></div>
        </section>

        <section className="connection">
          <div className="connection-icon">↗</div>
          <div className="connection-copy"><strong>{apiConfigured ? "API origin configured" : "Canonical API not connected"}</strong><p>{apiConfigured ? "The API address is configured. Authentication and health checks are not yet implemented." : "No production metrics or records are displayed. Connect the approved canonical API after its contract and authentication are ready."}</p></div>
          <span className={apiConfigured ? "tag configured" : "tag pending"}>{apiConfigured ? "CONFIGURED" : "NOT CONNECTED"}</span>
        </section>

        <div className="section-heading" id="modules"><div><span className="eyebrow">ADMINISTRATION</span><h2>Platform modules</h2></div><span className="muted">Modules activate as verified API capabilities ship</span></div>
        <div className="module-grid">
          {modules.map(([name, description], index) => (
            <article className="module-card" key={name}>
              <div className="module-top"><span className="module-number">{String(index + 1).padStart(2, "0")}</span><span className="module-state">PLANNED</span></div>
              <h3>{name}</h3><p>{description}</p><div className="card-foot"><span>API integration pending</span><span aria-hidden="true">↗</span></div>
            </article>
          ))}
        </div>
        <footer> KDA Admin Panel <span>Independent application · Shared canonical backend · Dark interface</span></footer>
      </section>
    </main>
  );
}