# Security Model

## Trust boundaries

The browser is untrusted. All authorization and validation happen on the canonical backend. The Admin Panel must never contain database credentials, cloud service-account keys, private API secrets, or privileged storage credentials.

## One identity, separate application sessions

- KDA Android, KD Website, and KDA Admin Panel authenticate the same canonical person account.
- Public self-registration creates only a CONTRIBUTOR account. There is no separate staff registration or second administrator identity.
- A promoted user keeps the same account ID, username/email, and password.
- The Admin Panel remains a separate website and deployment; it is not embedded in Android.
- Applications may issue separate host-only browser sessions for security. Those sessions must resolve to the same identity through a trusted identity provider and authorization-code + PKCE flow.
- Never share cookies across domains, pass passwords between applications, or put bearer tokens in browser local/session storage.
- Legacy AdminAccount/AdminSession records must be migrated through explicit verified identity links, never by matching email alone.

## Authentication

- Use one canonical identity authority and SSO session for the user across applications.
- Require secure, HttpOnly, SameSite cookies for browser sessions; use Secure cookies in production.
- CSRF protection for cookie-authenticated state-changing requests.
- Rate-limit login and recovery flows; use generic authentication failure messages.
- Enforce session expiry, revocation, and logout server-side.
- Require MFA for ADMIN and SUPER_ADMIN before production launch, with step-up authentication for high-risk operations.

## Authorization

- Deny by default. Public registration can assign only CONTRIBUTOR.
- Contributor level is a progress indicator, not an authorization input.
- ADMIN may promote/demote existing contributors to VALIDATOR, EXPERT, RESEARCHER, MODERATOR, DATA_STEWARD, and AUDITOR.
- SUPER_ADMIN may perform those promotions and appoint/revoke ADMIN accounts.
- ADMIN cannot modify ADMIN/SUPER_ADMIN accounts or grant SUPER_ADMIN. SUPER_ADMIN is bootstrap-only for initial root creation.
- The API checks the actor, target, action, current role, resource ownership, and policy on every request.
- UI route guards and hidden buttons are presentation only. The Admin Panel server session and backend API are authoritative.

## Audit

Record actor ID, action, target resource, before/after role, timestamp, outcome, mandatory reason, request/correlation ID, and safe before/after summaries. Do not log passwords, session tokens, raw audio, or unnecessary personal information. Audit records must be append-only to ordinary administrators.

## Data protection

- Minimize personal data in list views and exports.
- Mask sensitive identifiers unless operationally required.
- Validate and encode all user-controlled content.
- Apply pagination and server-side filtering.
- Use short-lived, scoped download links only when the backend authorizes them.
- Apply retention and deletion rules centrally; the UI must not bypass consent withdrawal or legal holds.

## High-risk operations

Role changes, account suspension, bulk exports, consent-related actions, dataset deletion, and storage repair require explicit confirmation, server-side policy checks, audit records, and step-up authentication where appropriate.

## Production release gates

MFA, CSRF protections, rate limits, dependency/security scanning, secret scanning, authorization tests, audit tests, backup/restore verification, cross-application SSO tests, and incident/rollback procedures must be in place before production use.
