"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import type { AdminAccountSummary } from "@/app/api/admin/accounts/route";

type Props = {
  actorId: string;
  actorRole: string;
};

const BASE_ROLES = [
  "CONTRIBUTOR",
  "VALIDATOR",
  "EXPERT",
  "RESEARCHER",
  "MODERATOR",
  "DATA_STEWARD",
  "AUDITOR",
];

function roleLabel(role: string) {
  return role.replaceAll("_", " ");
}

export default function AccountsManager({ actorId, actorRole }: Props) {
  const [accounts, setAccounts] = useState<AdminAccountSummary[]>([]);
  const [query, setQuery] = useState("");
  const [targetRoles, setTargetRoles] = useState<Record<string, string>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAccounts = useCallback(async (search: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: "50", offset: "0" });
      if (search.trim()) params.set("query", search.trim());
      const response = await fetch("/api/admin/accounts?" + params.toString(), {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const message =
          payload && typeof payload === "object" && "error" in payload &&
          payload.error && typeof payload.error === "object" && "message" in payload.error
            ? String(payload.error.message)
            : "Unable to load accounts.";
        throw new Error(message);
      }
      setAccounts(payload as AdminAccountSummary[]);
      setTargetRoles({});
      setReasons({});
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccounts("");
  }, [loadAccounts]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadAccounts(query);
  }

  async function changeRole(account: AdminAccountSummary) {
    const role = targetRoles[account.id] ?? account.role;
    const reason = reasons[account.id]?.trim() ?? "";
    if (role === account.role || reason.length < 5) return;
    if (!window.confirm(`Change ${account.display_name ?? account.email ?? "this account"} to ${roleLabel(role)}? Its active sessions will be revoked.`)) return;

    setSavingId(account.id);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch("/api/admin/accounts/" + account.id + "/role", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ role, reason }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const message =
          payload && typeof payload === "object" && "error" in payload &&
          payload.error && typeof payload.error === "object" && "message" in payload.error
            ? String(payload.error.message)
            : "The role change was rejected.";
        throw new Error(message);
      }
      setNotice(`${account.email ?? account.username ?? "Account"} is now ${roleLabel(role)}. Its active sessions were revoked.`);
      setReasons((current) => ({ ...current, [account.id]: "" }));
      await loadAccounts(query);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "The role change failed.");
    } finally {
      setSavingId(null);
    }
  }

  const roleOptions = actorRole === "SUPER_ADMIN"
    ? [...BASE_ROLES, "ADMIN"]
    : BASE_ROLES;

  return (
    <section className="accounts-section">
      <div className="section-heading">
        <div><span className="eyebrow">ACCESS GOVERNANCE</span><h2>Accounts</h2></div>
        <span className="muted">Showing up to 50 accounts</span>
      </div>

      <form className="accounts-search" onSubmit={search}>
        <label htmlFor="account-search">Search by email, username or display name</label>
        <div className="search-row">
          <input
            id="account-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search accounts"
            maxLength={160}
          />
          <button type="submit" disabled={loading}>Search</button>
          <button type="button" className="secondary-button" onClick={() => { setQuery(""); void loadAccounts(""); }} disabled={loading}>Reset</button>
        </div>
      </form>

      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="accounts-notice" role="status">{notice}</p>}
      {loading ? (
        <div className="accounts-empty">Loading accounts…</div>
      ) : accounts.length === 0 ? (
        <div className="accounts-empty">No matching accounts were found.</div>
      ) : (
        <div className="account-list">
          {accounts.map((account) => {
            const selectedRole = targetRoles[account.id] ?? account.role;
            const isSelf = account.id === actorId;
            const isActive = account.status === "ACTIVE";
            const isProtectedTarget = account.role === "SUPER_ADMIN" ||
              (actorRole === "ADMIN" && account.role === "ADMIN");
            return (
              <article className="account-row" key={account.id}>
                <div className="account-identity">
                  <div className="account-avatar">{(account.display_name ?? account.email ?? "K").slice(0, 1).toUpperCase()}</div>
                  <div className="account-details">
                    <strong>{account.display_name ?? account.username ?? "KDA account"}</strong>
                    <span>{account.email ?? "No email"}{account.username ? ` · @${account.username}` : ""}</span>
                    <small>Level {account.contributor_level} · {account.status} · MFA {account.mfa_enabled ? "enabled" : "not enabled"}</small>
                  </div>
                </div>
                <div className="account-role">
                  <span className="role-pill">{roleLabel(account.role)}</span>
                  {isSelf ? (
                    <span className="muted">Your own role cannot be changed here.</span>
                  ) : !isActive ? (
                    <span className="muted">Inactive accounts cannot be promoted.</span>
                  ) : isProtectedTarget ? (
                    <span className="muted">This account is outside your role-assignment boundary.</span>
                  ) : (
                    <div className="role-editor">
                      <label htmlFor={`role-${account.id}`}>New security role</label>
                      <select
                        id={`role-${account.id}`}
                        value={selectedRole}
                        onChange={(event) => setTargetRoles((current) => ({ ...current, [account.id]: event.target.value }))}
                      >
                        <option value={account.role}>{roleLabel(account.role)} (current)</option>
                        {roleOptions.filter((role) => role !== account.role).map((role) => (
                          <option value={role} key={role}>{roleLabel(role)}</option>
                        ))}
                      </select>
                      <label htmlFor={`reason-${account.id}`}>Audit reason</label>
                      <input
                        id={`reason-${account.id}`}
                        value={reasons[account.id] ?? ""}
                        onChange={(event) => setReasons((current) => ({ ...current, [account.id]: event.target.value }))}
                        placeholder="Why is this role changing?"
                        maxLength={1000}
                      />
                      <button
                        type="button"
                        onClick={() => void changeRole(account)}
                        disabled={savingId === account.id || selectedRole === account.role || (reasons[account.id]?.trim().length ?? 0) < 5}
                      >
                        {savingId === account.id ? "Saving…" : "Apply role change"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
