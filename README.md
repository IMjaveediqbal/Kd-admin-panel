# KDA Admin Panel

A separate, dark-first administration application for the Khowar Dataset ecosystem.

## Product boundaries

- **KDA Android:** offline-first contributor data collection.
- **KD Website:** public website and contributor-facing workflows.
- **KDA Admin Panel:** independent privileged operational interface for dataset governance and platform administration.
- **Canonical backend:** PostgreSQL-backed modular monolith, versioned HTTPS API, private object storage, and durable workers.

The three applications are independently deployable and share one authoritative backend and dataset. The Admin Panel never creates a second dataset or connects directly to production databases, Firebase, or object storage. All privileged operations go through authenticated, authorized backend APIs.

## Accepted architecture

Canonical Backend Option B was approved on 2026-12-01. The shared-identity and progressive-role decision is recorded in ADR 0002. Firebase remains transitional until staged migration gates pass; no big-bang cutover is authorized.

## Identity and progression

- One logical KDA account and one credential set across Android, KD Website, and Admin Panel.
- Public registration always creates a CONTRIBUTOR.
- Promotion changes authorization on the same account; it never creates a separate staff account or new password.
- Contributor Level (Level 0, Level 1, Level 2, etc.) is distinct from security roles. Levels never grant privileges automatically.
- The Admin Panel is separate, but authenticates the same existing account through the shared identity/session service.
- ADMIN and SUPER_ADMIN access is enforced by the canonical backend.
- SUPER_ADMIN is bootstrap-controlled. No public registration or ordinary role selector can grant it.

## Current implementation status

- [x] Accepted canonical backend ADR and target architecture.
- [x] Firebase-to-canonical migration, reconciliation, and rollback plan.
- [x] Media integrity and durable Sync protocol.
- [x] Initial Next.js App Router + TypeScript dark dashboard shell.
- [x] Server-only canonical API transport primitive with HTTPS/origin/path checks, no-store requests, timeouts, and correlation IDs.
- [x] Strict TypeScript, lint/build scripts, security headers, and environment example.
- [ ] npm lockfile for reproducible dependency installs.
- [x] CI lint, typecheck, and production build.
- [ ] Revalidate and promote Website foundation branch.
- [x] Initial OpenAPI 3.1 contract baseline drafted (design only; not yet published by a running backend).
- [ ] Reconcile contract operations against implemented backend routes; add generated typed wrappers and authentication/session integration.
- [x] Website route-tree inventory and integration-readiness audit (documentation only; no live integration).
- [x] Website admin-route source security review (not a penetration test).
- [x] Initial shared-account login BFF, encrypted HttpOnly session cookie, current-account lookup, and logout.
- [x] Initial Admin/Super Admin gate and MFA enrollment/step-up flow backed by canonical TOTP.
- [ ] Complete account-link migration and reconciliation for existing Website/Firebase identities.
- [ ] MFA reset/device management, cookie/session key rotation procedure, and security review.
- [ ] Real health/overview endpoints and operational modules.
- [ ] Staging, backup/restore, security, and release gates.

The current UI is a shell only. It deliberately shows no fabricated production counts and does not claim that API authentication, data loading, or administrative actions are implemented.

## Core modules

1. Overview and platform health
2. Contributors and administrator accounts
3. Dataset records and review queues
4. Validation and quality control
5. Sync operations and failure investigation
6. Storage and integrity monitoring
7. Analytics and exports
8. Audit log
9. Platform settings and access control

## Local development

Requirements: Node.js 20.11+ and npm.

1. Copy .env.example to .env.local.
2. Set KDA_API_BASE_URL to the canonical API origin.
3. Generate a unique ADMIN_SESSION_ENCRYPTION_KEY using the command in .env.example.
4. Install dependencies with npm install.
5. Run npm run dev.
6. Before a pull request, run npm run lint, npm run typecheck, and npm run build.

Never commit .env.local, credentials, service-account keys, production data, or real contributor audio.

## Server-side API transport

A server-only transport helper is available at src/lib/server/canonical-api.ts. The initial BFF now performs common-account login, stores the opaque upstream token inside an AES-256-GCM sealed host-only HttpOnly cookie, and calls the canonical API only from Next.js server routes/components. The cookie is Secure in production, SameSite=Strict, and expires with the 12-hour backend session. Mutating BFF routes require an exact same-origin Origin header. Browser JavaScript never receives the upstream bearer token. See docs/security/admin-panel-authentication.md.

## Architecture documents

- System overview: docs/architecture/overview.md
- Canonical backend target: docs/architecture/canonical-backend-target.md
- API contract overview: docs/architecture/api-contract.md
- OpenAPI 3.1 v1 contract baseline: docs/api/openapi-v1.yaml
- Shared identity and progressive RBAC: docs/architecture/admin-identity-and-session.md
- Admin Panel authentication: docs/security/admin-panel-authentication.md
- Integration readiness audit: docs/architecture/integration-readiness-audit.md
- Website admin route security review: docs/security/website-admin-route-review.md
- Sync integrity protocol: docs/architecture/sync-integrity-protocol.md
- Firebase migration plan: docs/migration/firebase-to-canonical.md
- Security model: docs/security/security-model.md
- Implementation roadmap: docs/roadmap/implementation.md


## Account and role management

The Admin Panel includes a server-rendered account directory and role-promotion workspace. It uses same-origin BFF routes and the canonical backend's MFA-gated `MANAGE_USERS` endpoints; the browser never receives the canonical bearer token. See [account role management](docs/identity/account-role-management.md).
