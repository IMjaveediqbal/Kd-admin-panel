# Admin Panel Authentication and Session Architecture

**Status:** Approved target design; implementation is gated on the canonical API and identity/session service.

## Security objectives

- Keep the Admin Panel independently deployable without creating a second administrator identity store.
- Reuse the canonical backend's authoritative Admin and Super Admin accounts, role assignments, account status, and audit trail.
- Never trust a role, account ID, or permission supplied by browser storage or request payloads.
- Keep session credentials out of JavaScript, URLs, logs, analytics, and client-visible API responses.
- Ensure every privileged API request is authorized by the backend, even when the UI hides a control.

## Recommended browser-to-backend pattern

Use a Backend-for-Frontend (BFF) boundary in the Next.js server runtime:

1. The browser navigates to the Admin Panel origin and starts an authorization-code flow with the canonical identity service.
2. The identity service authenticates the administrator and enforces MFA before granting production access.
3. The Admin Panel server completes the code exchange over a server-to-server channel. Use Authorization Code + PKCE; validate state, nonce, issuer, audience, redirect URI, and short-lived one-time authorization code.
4. The Admin Panel server stores the resulting server-side session reference securely. The browser receives only a random opaque session cookie scoped to the Admin Panel host.
5. Next.js server routes/components resolve the session server-side and call the canonical API server-to-server. No backend bearer token or client secret is exposed to browser JavaScript.
6. Logout revokes the canonical session and clears the Admin Panel cookie. Account disablement, role change, and global revocation must take effect promptly.

The exact protocol may be implemented with the existing Website session service if it is extended into a shared identity service and passes security review. Do not create a parallel Admin Panel password table or silently duplicate the Website cookie.

## Cookie requirements

- Host-only cookie; do not set a broad parent-domain cookie by default.
- `HttpOnly`, `Secure`, `SameSite=Lax` (or stricter where compatible), `Path=/`.
- Short, documented idle and absolute expiry; rotate session identifiers after authentication and privilege changes.
- CSRF protection for state-changing requests, including origin checks and anti-CSRF tokens where required.
- Never place session IDs in query strings or localStorage/sessionStorage.
- Clear cookie with matching path and attributes on logout.

## Authorization

- Canonical backend checks Admin/Super Admin status and permission on every protected operation.
- Admin: routine operations explicitly included in the permission matrix.
- Super Admin: administrator lifecycle and security-sensitive settings, with step-up MFA for high-risk actions.
- Deny by default. A missing or stale role is not an Admin.
- Contributor roles in `User` are not administrator roles and must never grant Admin Panel access.
- Role changes, account disablement, session revocation, exports, consent changes, retries, and sensitive settings are audited with actor, target, outcome, timestamp, and request/correlation ID.
- High-risk actions require confirmation and, where appropriate, re-authentication/step-up MFA.

## Cross-origin and deployment constraints

Prefer separate origins that are still under an organization-controlled HTTPS site, with the Admin Panel using a BFF. Do not depend on a cookie issued to the Website host being automatically sent to a different host. Do not solve this by weakening cookie scope.

CORS is not authentication. If browser-to-API calls are ever used directly, allow only exact approved origins, required methods/headers, and credential settings; never use wildcard origins with credentials. The BFF approach is preferred because it avoids exposing access tokens to browser code.

## Required tests before production

- Unauthenticated, expired, revoked, disabled, and malformed sessions are denied.
- Admin cannot call Super Admin-only routes even by crafting requests.
- Contributor account/role cannot access administrative endpoints.
- CSRF, login replay, state/nonce mismatch, redirect manipulation, and session fixation are rejected.
- Role change and account disablement invalidate or refresh existing authorization promptly.
- Logout revokes server session and clears cookie.
- MFA is required for production administrator sign-in; step-up MFA covers high-risk actions.
- Secrets, cookies, tokens, and personal data are absent from logs and client bundles.

## Release gate

No production Admin Panel access until the identity integration, MFA, CSRF protections, server-side permission checks, audit events, session revocation, and automated security tests are implemented and reviewed.
