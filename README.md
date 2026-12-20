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
- [ ] Dependency lockfile and CI verification.
- [ ] Revalidate and promote Website foundation branch.
- [x] Initial OpenAPI 3.1 contract baseline drafted (design only; not yet published by a running backend).
- [ ] Reconcile contract operations against implemented backend routes; add generated typed wrappers and authentication/session integration.
- [x] Website route-tree inventory and integration-readiness audit (documentation only; no live integration).
- [x] Website admin-route source security review (not a penetration test).
- [ ] Shared KDA identity/session service and account-link migration.
- [ ] Complete role model, contributor levels, permission matrix, and MFA.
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

A server-only transport helper is available at src/lib/server/canonical-api.ts. It is not an authentication system and must only receive credentials from a trusted server-side session adapter. Do not import it into Client Components or pass browser-supplied access tokens. See docs/architecture/canonical-api-client.md.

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
