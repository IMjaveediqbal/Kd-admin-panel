# Integration Readiness Audit

**Audit date:** 2026-12-01  
**Scope:** KD Website foundation branch, Admin/Super Admin authorization PR, and KDA Admin Panel main branch.

## Executive decision

Do not connect the Admin Panel directly to the current Website route handlers yet. Keep the three applications separate and move toward the approved canonical PostgreSQL modular backend with a versioned `/api/v1` contract.

The Admin Panel's server-only transport helper deliberately accepts only `/api/v1/` paths. The Website foundation currently exposes Next.js application routes under unversioned `/api/*`. These are not yet a compatible canonical API contract.

## Verified repository state

### KD Website

- Foundation branch audited: `architecture/platform-foundation`.
- Admin authorization PR: [#1](https://github.com/IMjaveediqbal/KD-website-/pull/1), base `architecture/platform-foundation`, head `feat/admin-role-authorization`.
- PR remains **open and Draft**; do not merge or deploy based only on this audit.
- Head commit audited: `90b6fdaabac4cd2f03f92fdf6034781be448c2ab`.
- GitHub Actions CI for that head commit completed with conclusion **success**.
- CI success is not a substitute for migration testing, security review, or production readiness.

### Website API route inventory observed on the foundation branch

The current Next.js route tree includes:

| Route | Observed purpose |
| --- | --- |
| `/api/admin/auth/login` | Administrative password login (role PR head) |
| `/api/admin/auth/logout` | Administrative logout |
| `/api/admin/auth/me` | Current administrative session |
| `/api/admin/audio/[audioId]/playback` | Audio playback access |
| `/api/admin/contributions/[id]/decision` | Contribution moderation decision |
| `/api/admin/users/[id]/status` | User status administration |
| `/api/auth/login` | Contributor login |
| `/api/auth/logout` | Contributor logout |
| `/api/auth/me` | Contributor session lookup |
| `/api/auth/register` | Contributor registration |

These are existing application routes, not an approved public/versioned canonical API specification. This inventory is a route-tree inventory, not a complete behavioral or authorization audit of every handler.

## Authentication and authorization findings

- Website administrative sessions use a separate `kd_admin_session` cookie and database-backed hashed session token.
- Cookie settings observed: HttpOnly, SameSite Strict, path `/`, eight-hour expiry; Secure is enabled when `NODE_ENV=production`.
- The cookie is host-only by default. It will not automatically authenticate a separately hosted Admin Panel. Do not broaden cookie domain scope as a shortcut.
- The role PR introduces distinct `ADMIN` and `SUPER_ADMIN` roles and a `requireSuperAdmin()` guard.
- The role PR explicitly does not implement MFA or cross-host Admin Panel session transport. Both remain production blockers.
- The current guard throws `ADMIN_UNAUTHENTICATED` / `ADMIN_FORBIDDEN` errors. Future route handlers must consistently map these to safe HTTP 401/403 responses; avoid leaking internal errors.
- The login handler currently creates a password-authenticated session. Do not treat this as MFA-protected authentication.

## Admin Panel findings

- The Admin Panel dashboard is a UI shell; all eight modules are marked planned and no live metrics or records are displayed.
- The dashboard explicitly reports that the canonical API is not connected until the contract and authentication are ready.
- `src/lib/server/canonical-api.ts` is a server-only transport primitive, not an authenticated integration. It requires a configured API origin, restricts calls to `/api/v1/`, rejects redirects, disables caching, and supports bounded timeouts and correlation IDs.
- No API health check, verified endpoint wrapper, identity/session adapter, or live dashboard data source is established by this audit.

## Required architecture for cross-host administration

1. Introduce a trusted shared identity/session service or canonical identity module.
2. Use an authorization-code flow with PKCE and strict state/nonce/issuer/audience/redirect-URI validation.
3. Keep browser sessions host-only, opaque, HttpOnly, Secure, and SameSite Strict. The Admin Panel should use its own BFF session.
4. Exchange authorization codes server-to-server; never expose bearer tokens in browser JavaScript or local storage.
5. Enforce role and permission checks in the canonical backend on every privileged operation. UI hiding is not authorization.
6. Require MFA before production and step-up MFA for high-risk actions.
7. Add CSRF protections, session revocation, audit events, rate limits, and security tests.

## Integration blockers

- [ ] Canonical backend API routes and OpenAPI 3.1 contract are not yet implemented/verified.
- [ ] Website's current unversioned routes have not been migrated behind the canonical API.
- [ ] Cross-host identity/session exchange is not implemented.
- [ ] MFA and recovery procedures are not implemented.
- [ ] Consistent 401/403 error mapping and authorization tests are not verified across all admin routes.
- [ ] Admin Panel dependency lockfile and repeatable clean-install CI verification remain outstanding.
- [ ] No end-to-end integration tests or production deployment evidence.

## Next implementation sequence

1. Complete a handler-by-handler authorization review of the Website admin routes and finish migration tests for PR #1.
2. Define and review OpenAPI 3.1 for the canonical API; preserve stable IDs, idempotency, pagination, request IDs, and structured errors.
3. Implement canonical identity, Admin/Super Admin authorization, MFA, and BFF code exchange.
4. Add typed Admin Panel server-side endpoint wrappers only after routes are backed by the approved OpenAPI contract.
5. Add contract tests and integration tests before enabling dashboard modules.
6. Keep Android Firebase compatibility and offline capture intact until the canonical sync protocol passes integrity and recovery tests.

## Non-negotiable data safety

The Android sync contract must verify the uploaded object's SHA-256 and byte size, durable contribution and consent metadata, and a server-issued durable receipt. The Android client must persist that receipt and the synced state locally before any local audio cleanup. Never infer successful sync from object existence alone.
