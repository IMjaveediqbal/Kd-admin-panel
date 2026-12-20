# KDA Admin Panel

A separate, dark-first administration application for the Khowar Dataset ecosystem.

## Product boundaries

- **KDA Android:** offline-first contributor data collection.
- **KD Website:** public website and contributor-facing workflows.
- **KDA Admin Panel:** privileged operational interface for dataset governance and platform administration.
- **Canonical backend:** PostgreSQL-backed modular monolith, versioned HTTPS API, private object storage, and durable workers.

The three applications are independently deployable and share one authoritative backend and dataset. The Admin Panel must never create a second dataset or connect directly to production databases, Firebase, or object storage. All privileged operations go through authenticated, authorized backend APIs.

## Accepted architecture

Canonical Backend Option B was approved on 2026-12-01. See [ADR 0001](docs/decisions/0001-canonical-backend-and-migration.md). Firebase remains transitional until staged migration gates pass; no big-bang cutover is authorized.

## Initial product decisions

- Separate GitHub repository and separately deployable web application.
- Dark administration interface.
- One shared person identity and credential across Android, KD Website, and Admin Panel; the Admin Panel remains a separate website.
- Public registration always creates a CONTRIBUTOR account. Authorized admins promote that same account; there are no separate staff signups or credentials.
- Contributor level is progress only; authorization roles are granted explicitly and enforced by the backend. See [ADR 0002](docs/decisions/0002-unified-identity-progressive-authorization.md) and [identity/RBAC model](docs/security/identity-and-progressive-rbac.md).
- Complete operational scope delivered incrementally.
- API-first integration; do not assume endpoints exist until reconciled with real backend routes.
- Offline-first capture remains an Android responsibility.
- **Never delete local audio until server verification and local Sync confirmation.**

## Current implementation status

- [x] Accepted canonical backend ADR and target architecture.
- [x] Firebase-to-canonical migration, reconciliation, and rollback plan.
- [x] Media integrity and durable Sync protocol.
- [x] Initial Next.js App Router + TypeScript dark dashboard shell.
- [x] Server-only canonical API transport primitive with HTTPS/origin/path checks, no-store requests, timeouts, and correlation IDs.
- [x] Strict TypeScript, lint/build scripts, security headers, and environment example.
- [ ] Dependency lockfile and CI verification.
- [ ] Revalidate and promote Website foundation branch.
- [x] Initial OpenAPI 3.1 contract baseline drafted (design only; not yet published by a running backend).
- [ ] Reconcile contract operations against implemented backend routes; add generated typed wrappers and authentication/session integration.
- [x] Website route-tree inventory and integration-readiness audit (documentation only; no live integration).
- [x] Website admin-route source security review (not a penetration test).
- [ ] Backend Admin/Super Admin role model and MFA.
- [ ] Canonical backend repository/service ownership and implementation scaffold.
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

1. Copy .env.example to .env.local when the canonical API origin is ready.
2. Install dependencies with npm install.
3. Run npm run dev.
4. Before a pull request, run npm run lint, npm run typecheck, and npm run build.

Never commit .env.local, credentials, service-account keys, production data, or real contributor audio.

## Server-side API transport

A server-only transport helper is available at `src/lib/server/canonical-api.ts`. It is not an authentication system and must only receive credentials from a trusted server-side session adapter. Do not import it into Client Components or pass browser-supplied access tokens. See [API client boundary](docs/architecture/canonical-api-client.md).

## Architecture documents

- [System overview](docs/architecture/overview.md)
- [Canonical backend target](docs/architecture/canonical-backend-target.md)
- [API contract overview](docs/architecture/api-contract.md)
- [OpenAPI 3.1 v1 contract baseline](docs/api/openapi-v1.yaml)
- [Integration readiness audit](docs/architecture/integration-readiness-audit.md)
- [Website admin route security review](docs/security/website-admin-route-review.md)
- [Sync integrity protocol](docs/architecture/sync-integrity-protocol.md)
- [Integration audit](docs/architecture/integration-audit.md)
- [Firebase migration plan](docs/migration/firebase-to-canonical.md)
- [Security model](docs/security/security-model.md)
- [Unified identity and progressive RBAC](docs/security/identity-and-progressive-rbac.md)
- [ADR 0002: Unified identity](docs/decisions/0002-unified-identity-progressive-authorization.md)
- [Implementation roadmap](docs/roadmap/implementation.md)
