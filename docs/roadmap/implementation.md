# Implementation Roadmap

## Phase 0 — Architecture and repository baseline (complete)
- [x] Separate Admin Panel repository and product boundaries.
- [x] Approve PostgreSQL modular monolith as canonical backend (ADR 0001).
- [x] Define target architecture, API capabilities, security baseline, and Sync invariant.
- [x] Document integration audit, staged Firebase migration, reconciliation, and rollback.
- [ ] Revalidate exact branch heads and current release/deployment configuration before backend changes.

## Phase 1 — Admin application shell (scaffolded; verification pending)
- [x] Next.js App Router + TypeScript shell and dark responsive dashboard.
- [x] Pinned direct dependencies and strict TypeScript configuration.
- [x] Basic security headers and server-only API origin configuration.
- [x] CI workflow definition for lint, typecheck, and production build.
- [ ] Generate and commit package lockfile; run CI and fix any issues.
- [ ] Add component/unit tests, accessible navigation, and reusable loading/error/empty states.
- [ ] Add server-side API client only after authentication/session transport is agreed.

## Phase 2 — Canonical backend remediation and contract
- [ ] Review Website architecture/platform-foundation against main and promote only via reviewed PR.
- [ ] Reconcile all current API routes, server actions, Prisma models, and Firebase Functions.
- [ ] Add separate AdminRole enum and AdminAccount.role (Admin/Super Admin); never reuse contributor role as admin authorization.
- [ ] Add explicit provider identity-link model for Firebase UID and migration provenance.
- [ ] Define canonical contribution/media/consent/Sync receipt schema and status mapping.
- [ ] Publish OpenAPI 3.1 and contract tests under /api/v1.
- [ ] Add transactional outbox and durable background-job processing where required.
- [ ] Configure isolated staging PostgreSQL and private object storage.

## Phase 3 — Sync integrity and consent (critical path)
- [ ] Replace client-asserted consent with captured purpose-specific consent evidence.
- [ ] Implement scoped upload sessions and server-side size/SHA-256 verification.
- [ ] Commit contribution, consent references, verification state, receipt, and audit/outbox data durably.
- [ ] Implement idempotent completion and recovery after lost responses.
- [ ] Update Android Room/WorkManager to persist receipt and SYNCED state atomically.
- [ ] Add offline, process-death, reboot, account-switch, withdrawal, conflict, and local-retention tests.

## Phase 4 — Authentication and authorization
- [ ] Decide Firebase Authentication retention/replacement before account cutover.
- [ ] Integrate canonical admin session mechanism with the separate Admin Panel.
- [ ] Enforce Admin and Super Admin permissions on every server request.
- [ ] Implement MFA, session expiry/revocation, CSRF/origin checks, throttling, and re-authentication for sensitive actions.
- [ ] Test unauthenticated, unauthorized, privilege escalation, and session invalidation paths.

## Phase 5 — Read-only operational overview
- [ ] Health/readiness and service status.
- [ ] Real contributor/dataset aggregates and queue age buckets.
- [ ] Recent audit activity.
- [ ] Display source, freshness, request/correlation ID, and partial/unavailable state.
- [ ] No fabricated production metrics or hidden mock fallback.

## Phase 6 — Dataset, validation, contributors
- [ ] Server-paginated dataset browser, record detail, provenance, and consent references.
- [ ] Review queues, reasoned decisions, version history, and conflict visibility.
- [ ] Privacy-minimized contributor support views and account lifecycle.

## Phase 7 — Sync, storage, analytics, audit, settings
- [ ] Sync timeline, typed failures, safe retry/pause where supported, and integrity evidence.
- [ ] Storage usage, orphan detection, and verified object status.
- [ ] Aggregate analytics and controlled asynchronous exports.
- [ ] Searchable append-only audit log.
- [ ] Super Admin-only administrator lifecycle and security settings.

## Phase 8 — Staged migration and production release
- [ ] Snapshot/backfill using idempotent migration ledger and immutable source IDs.
- [ ] Reconcile counts, IDs, checksums, consent eligibility, and storage references.
- [ ] Internal pilot, opt-in cohorts, observation windows, and stop thresholds.
- [ ] Backup/restore drill, security review, monitoring, support, and rollback rehearsal.
- [ ] Retire Firebase write paths only after parity and explicit sign-off.

## Delivery rules

- Each phase ends with a reviewable commit and passing checks.
- Never invent backend endpoints. Map to existing routes or implement missing server capabilities first.
- Do not use mock data in production builds.
- Do not expose privileged actions before backend authorization exists.
- Preserve Android offline-first capture.
- Never delete local audio before server verification, durable receipt, and local receipt persistence.
- No production migration or Firebase shutdown without an explicit go/no-go approval.
