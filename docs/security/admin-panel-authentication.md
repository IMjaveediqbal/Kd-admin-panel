# Admin Panel Authentication and Shared Identity

**Status:** Accepted design; an initial shared-account BFF login, encrypted HttpOnly cookie, server-side current-account check, logout, and MFA enrollment/step-up flow are implemented. Production rollout remains gated on identity reconciliation and security review.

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
4. The initial integration currently authenticates through the canonical common-login endpoint over HTTPS. A future one-time authorization-code exchange is still preferred when the Website identity provider and all clients are ready.
5. The Admin Panel seals the opaque canonical bearer token inside an AES-256-GCM encrypted cookie. The cookie is host-only, HttpOnly, Secure in production, SameSite=Strict, and expires with the upstream session. The encryption key is server-only and configured as ADMIN_SESSION_ENCRYPTION_KEY.
6. Next.js server routes/components decrypt the cookie only on the server and call the canonical API server-to-server. No backend bearer token or client secret is exposed to browser JavaScript.
7. Mutating BFF routes enforce exact Origin equality. Logout revokes the canonical session and clears the cookie. Account disablement and role change revoke upstream sessions, so the next protected request is denied.

The identity provider may reuse the existing KD Website account/session foundation after it is extended and reviewed, or be implemented in the canonical backend. That implementation choice must result in one logical account and one credential authority. Do not create a parallel Admin Panel password table or silently duplicate Website/Firebase identities.

## Cookie requirements

- Host-only cookie; do not set a broad parent-domain cookie by default.
- HttpOnly, Secure in production, SameSite=Strict, Path=/; use a host-only cookie with no Domain attribute.
- The current BFF cookie is AES-256-GCM sealed and contains the upstream opaque token. Treat ADMIN_SESSION_ENCRYPTION_KEY as a high-value secret and rotate only with a planned invalidation/re-encryption strategy.
- Short, documented idle and absolute expiry; rotate session identifiers after authentication and privilege changes.
- Exact Origin validation on every state-changing BFF request. Add a synchronizer token if future cross-origin or relaxed SameSite behavior is introduced.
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


## Current BFF routes

- `POST /api/auth/login` — sends username/email and password to the canonical shared login API, rejects non-admin roles, and sets the sealed HttpOnly cookie. It never returns the upstream bearer token.
- `GET /api/auth/me` — resolves the cookie server-side and returns the current canonical identity and effective permissions.
- `POST /api/auth/logout` — revokes the upstream session and clears the cookie.
- `POST /api/auth/mfa/enroll`, `/verify-enrollment`, and `/step-up` — proxy TOTP setup and step-up through the BFF.
- The dashboard server component checks ADMIN/SUPER_ADMIN role and `ACCESS_ADMIN_PANEL` on every render. Missing MFA redirects to the MFA workflow.

The current sealed-cookie approach is an initial BFF. In production, set `ADMIN_PUBLIC_ORIGIN` to the exact browser-visible origin; mutating requests fail closed if it is missing or mismatched. A stateful server-side session reference and one-time authorization-code exchange remain possible future hardening steps; no bearer token is exposed to browser JavaScript.
