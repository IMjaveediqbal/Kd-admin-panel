# Security Model

## Trust boundaries

The browser is untrusted. All authorization and validation happen on the server. The Admin Panel must never contain database credentials, cloud service-account keys, private API secrets, or privileged storage credentials.

## Shared authentication

- One logical KDA account and one credential authority across Android, KD Website, and KDA Admin Panel.
- Promotion preserves the same account ID and username/email/password.
- Admin Panel uses the shared identity/session service through a server-side BFF; it does not maintain a parallel administrator password table.
- Firebase identity links remain transitional until staged migration gates pass. Never auto-merge identities by email alone.
- Use HttpOnly, Secure in production, SameSite cookies; server-side expiry and revocation; CSRF/origin protection; login throttling; and generic authentication errors.
- Require MFA for privileged administrators before production access.

## Authorization

Deny by default. The API checks the actor, resource, action, account status, and current policy on every request. UI route guards and hidden buttons are presentation only.

Security roles:
- CONTRIBUTOR — default public registration role.
- VALIDATOR — peer validation.
- EXPERT — linguistic/cultural verification.
- RESEARCHER — approved research access.
- MODERATOR — community moderation.
- DATA_STEWARD — metadata/data governance.
- AUDITOR — read-only audit oversight.
- ADMIN — operational Admin Panel access and permitted operations.
- SUPER_ADMIN — administrator lifecycle and platform-wide security controls.

Contributor level is a separate progression metric and never grants a security role automatically. Public registration cannot select a role. Role assignment is an audited backend operation. SUPER_ADMIN is bootstrap-controlled.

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

Role changes, account suspension, bulk exports, consent-related actions, dataset deletion, and storage repair require explicit confirmation, server-side policy checks, audit records, and (where appropriate) re-authentication/MFA.

## Production release gates

Shared identity integration, MFA, CSRF protections, rate limits, dependency/security scanning, secret scanning, authorization tests, audit tests, backup/restore verification, and incident/rollback procedures must be in place before production use.
