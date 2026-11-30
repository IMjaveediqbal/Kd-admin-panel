# Implementation Roadmap

## Phase 0 — Foundation (current)

- [x] Create separate GitHub repository.
- [x] Define product boundaries and shared-backend architecture.
- [x] Define API expectations and Sync safety invariant.
- [x] Define security baseline and implementation sequence.
- [ ] Reconcile contracts against current KDA Android, KD Website, and Cloud Functions code.

## Phase 1 — Application scaffold

- Next.js App Router + TypeScript.
- Linting, formatting, type checking, unit-test setup, and CI.
- Dark responsive shell: navigation, header, breadcrumbs, loading/error/empty states.
- Typed API client with environment configuration and request correlation.
- No production secrets or fake production authentication.

## Phase 2 — Authentication and authorization

- Integrate the existing shared administrator session mechanism.
- Admin and Super Admin permission model.
- Server-enforced route and action protection.
- Session expiry/revocation, CSRF, login throttling, and MFA readiness.
- Tests for unauthenticated and unauthorized access.

## Phase 3 — Operational overview

- Backend health and service status.
- Contributor and dataset aggregates.
- Queue counts and age buckets.
- Recent audit activity and clear data freshness timestamps.

## Phase 4 — Dataset and validation

- Searchable dataset browser with server-side pagination.
- Record detail and provenance/consent references.
- Review queues and reasoned validation decisions.
- Version history and conflict visibility.

## Phase 5 — Sync operations (critical)

- Queue and per-contribution status timeline.
- Stuck/failed item investigation and safe retry.
- Integrity evidence: SHA-256, size, durable receipt.
- Retry classification, attempt history, and correlation IDs.
- Tests proving no admin action can falsely mark an upload synced or delete local Android audio.

## Phase 6 — Contributors, storage, analytics

- Contributor account/support views with privacy minimization.
- Storage usage and integrity monitoring.
- Aggregate analytics and controlled asynchronous exports.

## Phase 7 — Audit and settings

- Searchable append-only audit log.
- Admin lifecycle and role management (Super Admin only).
- Security-sensitive settings with re-authentication and audit trail.

## Phase 8 — Production hardening

- End-to-end and API contract tests.
- Accessibility and responsive testing.
- Security/dependency/secret scans.
- Staging deployment, monitoring, backup/restore and rollback rehearsal.
- Production release checklist and operator documentation.

## Delivery rules

- Each phase ends with a reviewable commit and passing checks.
- Never invent backend endpoints. Map to existing APIs or implement missing server capabilities first.
- Do not use mock data in production builds.
- Do not expose privileged actions before backend authorization exists.
- Preserve Android's offline-first workflow and the rule: never delete local audio before verified server acknowledgement and local persistence.
