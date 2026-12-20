# Admin Panel Authentication and Shared Identity

**Status:** Accepted target design; implementation is gated on the canonical shared identity/session service.

## Security objectives

- Keep the Admin Panel independently deployable without creating a second identity or password store.
- Reuse each person's existing KDA account, credentials, canonical ID, role assignment, account status, and audit history.
- Promotion changes permissions on the same account; it never creates a new staff account for an existing contributor.
- Never trust a role, account ID, or permission supplied by browser storage or request payloads.
- Keep session credentials out of JavaScript, URLs, logs, analytics, and client-visible API responses.

## Recommended browser-to-backend pattern

Use a Backend-for-Frontend (BFF) boundary in the Next.js server runtime:

1. The browser navigates to the Admin Panel origin and starts an authorization-code flow with the shared KDA identity service.
2. The user signs in with the same username/email and password used for the KDA account. No Admin-only password is created.
3. The identity service validates account status and current authorization and enforces MFA before production Admin Panel access.
4. The Admin Panel server completes the code exchange over a server-to-server channel. Validate state, nonce, issuer, audience, redirect URI, and short-lived one-time authorization code.
5. The Admin Panel server stores the resulting server-side session reference securely. The browser receives only a random opaque session cookie scoped to the Admin Panel host.
6. Next.js server routes/components resolve the session server-side and call the canonical API server-to-server. No backend bearer token or client secret is exposed to browser JavaScript.
7. Logout revokes the shared/canonical session and clears the Admin Panel cookie. Account disablement, role change, and global revocation must take effect promptly.

The identity provider may reuse the existing KD Website account/session foundation after it is extended and reviewed, or be implemented in the canonical backend. That implementation choice must result in one logical account and one credential authority. Do not create a parallel Admin Panel password table or silently duplicate Website/Firebase identities.

## Cookie requirements

- Host-only cookie; do not set a broad parent-domain cookie by default.
- HttpOnly, Secure in production, SameSite=Lax (or stricter where compatible), Path=/.
- Short, documented idle and absolute expiry; rotate session identifiers after authentication and privilege changes.
- CSRF protection for state-changing requests, including origin checks and anti-CSRF tokens where required.
- Never place session IDs in query strings or localStorage/sessionStorage.
- Clear cookie with matching path and attributes on logout.

## Authorization

- Canonical backend checks role and permission on every protected operation.
- Only ADMIN and SUPER_ADMIN may access Admin Panel routes and data.
- CONTRIBUTOR, VALIDATOR, EXPERT, RESEARCHER, MODERATOR, DATA_STEWARD, and AUDITOR do not receive Admin Panel access merely by having their role.
- ADMIN receives routine operations explicitly included in the permission matrix.
- SUPER_ADMIN receives administrator lifecycle and security-sensitive settings, with step-up MFA for high-risk actions.
- Contributor levels are not roles and never grant administrative permissions.
- Deny by default. A missing, stale, or conflicting role is not an Admin.
- Role changes, account disablement, session revocation, exports, consent changes, retries, and sensitive settings are audited with actor, target, outcome, timestamp, and request/correlation ID.
- High-risk actions require confirmation and, where appropriate, re-authentication/step-up MFA.

## Cross-origin and deployment constraints

Prefer a server-side BFF on the Admin Panel origin. Do not depend on a cookie issued to the Website host being automatically sent to a different host. Do not solve this by weakening cookie scope.

CORS is not authentication. If browser-to-API calls are ever used directly, allow only exact approved origins, required methods/headers, and credential settings; never use wildcard origins with credentials.

## Required tests before production

- Existing KDA credentials authenticate the same canonical account in the Admin Panel.
- Promotion preserves account ID, username/email, password, contribution history, and consent history.
- Unauthenticated, expired, revoked, disabled, and malformed sessions are denied.
- Contributor and non-admin roles cannot access administrative endpoints.
- Admin cannot call Super Admin-only routes even by crafting requests.
- CSRF, login replay, state/nonce mismatch, redirect manipulation, and session fixation are rejected.
- Role change and account disablement invalidate or refresh existing authorization promptly.
- Logout revokes the server session and clears the cookie.
- MFA is required for production administrator sign-in; step-up MFA covers high-risk actions.
- Secrets, cookies, tokens, and personal data are absent from logs and client bundles.

## Release gate

No production Admin Panel access until the shared identity integration, MFA, CSRF protections, server-side permission checks, audit events, session revocation, migration reconciliation, and automated security tests are implemented and reviewed.
