# Security Model

## Trust boundaries

The browser is untrusted. All authorization and validation happen on the server. The Admin Panel must never contain database credentials, cloud service-account keys, private API secrets, or privileged storage credentials.

## Authentication

- Use the shared backend's established administrator identity/session mechanism where possible.
- Require secure, HttpOnly, SameSite cookies for browser sessions; use Secure cookies in production.
- CSRF protection for cookie-authenticated state-changing requests.
- Rate-limit login and recovery flows; use generic authentication failure messages.
- Enforce session expiry, revocation, and logout server-side.
- Require MFA for privileged administrators before production launch.

Do not create a parallel admin identity store if the KD Website/shared backend already owns administrator sessions. Reconcile its existing implementation before building another login system.

## Authorization

Initial roles: Admin and Super Admin. Deny by default. The API checks the actor, resource, action, and current policy on every request. UI route guards and hidden buttons are not security controls. Super Admin-only actions include administrator provisioning, role changes, and security-sensitive platform settings, subject to the final permission matrix.

## Audit

Record actor ID, action, target resource, timestamp, outcome, reason where applicable, request/correlation ID, and safe before/after summaries. Do not log passwords, session tokens, raw audio, or unnecessary personal information. Audit records must be append-only to ordinary administrators.

## Data protection

- Minimize personal data in list views and exports.
- Mask sensitive identifiers unless operationally required.
- Validate and encode all user-controlled content.
- Apply pagination and server-side filtering.
- Use short-lived, scoped download links only when the backend authorizes them.
- Apply retention and deletion rules centrally; the UI must not bypass consent withdrawal or legal holds.

## High-risk operations

Role changes, account suspension, bulk exports, consent-related actions, dataset deletion, and storage repair require explicit confirmation, server-side policy checks, audit records, and (where appropriate) re-authentication.

## Production release gates

MFA, CSRF protections, rate limits, dependency/security scanning, secret scanning, authorization tests, audit tests, backup/restore verification, and incident/rollback procedures must be in place before production use.
