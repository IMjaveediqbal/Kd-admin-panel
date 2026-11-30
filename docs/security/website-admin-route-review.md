# Website Admin Route Security Review

**Review date:** 2026-12-01  
**Reviewed ref:** `feat/admin-role-authorization`  
**Scope:** Admin login, logout, session introspection, contribution moderation, and user status routes. This is a source review, not a penetration test.

## Positive controls observed

- Admin authentication is separated from contributor authentication and uses a dedicated `AdminAccount` / `AdminSession` model.
- Session tokens are generated with cryptographic randomness; only SHA-256 token hashes are stored in PostgreSQL.
- Admin session cookie is HttpOnly, SameSite Strict, path-scoped to `/`, and expires after eight hours.
- Login checks request origin and uses bcrypt password verification, including a dummy hash for unknown accounts to reduce account-enumeration timing differences.
- Login throttling keys are HMAC-derived using `AUTH_SECRET`; login failure responses are generic.
- Mutating admin routes check trusted request origin, require an active admin session, and apply per-admin rate limiting.
- Contribution moderation uses a database transaction and returns 404/409 for missing/conflicting records.
- The role PR separates `ADMIN` and `SUPER_ADMIN`; contributor `Role` values do not themselves grant admin-account access.

## Findings and required actions

### Blocker: no MFA or step-up authentication

The login handler authenticates by password only and creates a fully privileged admin session immediately. There is no observed MFA challenge, enrolled factor, recovery process, or step-up gate for high-risk actions.

**Required:** implement MFA enrollment, challenge verification, recovery codes, factor reset controls, audit events, and step-up verification for sensitive actions before production. Do not label the current login as MFA-protected.

### High: admin session introspection needs explicit cache policy

`GET /api/admin/auth/me` returns the current admin or 401 but does not explicitly set `Cache-Control: no-store`.

**Required:** set `Cache-Control: no-store, private` on session and identity responses, and ensure reverse proxies/CDNs do not cache them. Apply equivalent policy to login/logout responses.

### High: session lifecycle needs revocation and concurrency tests

The session model has expiry and revocation fields, and lookup checks usability. The reviewed routes do not establish end-to-end tests for immediate revocation, disabled-account access, expiry boundaries, concurrent logout, or session fixation/rotation.

**Required:** add integration tests proving revoked, expired, and disabled-admin sessions are rejected on every privileged route. Verify a fresh session token is issued after authentication and never reused.

### Medium: route error handling is inconsistent

The login and moderation/status routes catch internal failures and return generic messages. The logout route has a best-effort cookie-clearing fallback but still returns HTTP 500 after the initial session operation fails. The `/me` route has no local error mapping.

**Required:** standardize structured error responses and request IDs; map unauthenticated/forbidden cases to 401/403; avoid leaking stack traces; distinguish successful local cookie clearing from server-side revocation failure in a safe way.

### Medium: forwarded client address relies on ingress configuration

Login throttling reads `X-Forwarded-For` / `X-Real-IP`. A code comment correctly states that ingress must overwrite forwarded headers. The security of IP-based throttling therefore depends on deployment proxy configuration.

**Required:** document and enforce trusted proxy behavior at ingress; do not accept arbitrary client-supplied forwarding headers from the public edge. Add account-wide and network-wide abuse controls.

### Medium: no explicit idempotency/concurrency contract for admin mutations

Contribution moderation uses a transaction and conflict handling, but the public contract does not yet define idempotency keys, optimistic concurrency/version checks, or a consistent audit envelope across all admin mutations.

**Required:** define canonical API mutation semantics, include actor, action, target, request ID, timestamp, and outcome in append-only audit events, and add duplicate-request/concurrency tests.

## Canonical API migration decision

Do not expose these Next.js routes as the canonical API by merely renaming them. Treat them as existing Website BFF/application routes. Move domain operations into the canonical backend behind versioned `/api/v1` endpoints, and let Website and Admin Panel server-side BFFs call those endpoints using separately authenticated service/session credentials.

Do not share the Website's host-only `kd_admin_session` cookie with the Admin Panel. Each application must retain a host-only browser session. Use a standards-based authorization-code + PKCE exchange through a trusted identity service, with MFA and server-side role checks.

## Gate before Admin Panel integration

- [ ] MFA and step-up authentication design approved and implemented.
- [ ] Cache policy added to all identity/session responses.
- [ ] Session lifecycle and revocation integration tests pass.
- [ ] Consistent structured errors and request IDs.
- [ ] Trusted ingress proxy configuration documented and tested.
- [ ] Canonical OpenAPI contract defines admin permissions and mutation semantics.
- [ ] Canonical backend endpoints exist and pass contract/security tests.
