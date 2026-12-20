# Canonical API v1 Implementation Specification

**Decision:** Canonical Backend Option B is approved.
**Status:** Implementation specification; endpoint inventory and server implementation are still required.

## 1. Backend shape

Start with a modular monolith. Keep one deployable backend and one canonical PostgreSQL database, with clear module boundaries and transactional rules. Split a module into a separate service only when measured scaling, isolation, or operational needs justify it.

Required modules:

- One shared KDA identity and credential authority
- Identity-provider linking and staged migration
- Contributor progression level and role-based authorization
- Contributions and submission lifecycle
- Consent ledger and withdrawal
- Audio ingestion, object storage, and integrity verification
- Sync orchestration and durable receipts
- Validation and quality control
- Curated dataset and immutable revisions
- Dataset release manifests and exports
- Audit and operational telemetry

The existing Website foundation is a candidate source of reusable implementation, not automatically the production canonical backend. Revalidate branch state and run its tests before promotion.

## 2. API conventions

- Prefix: `/api/v1`; HTTPS only outside local development.
- Publish OpenAPI 3.1 from the running server and validate it in CI.
- JSON request/response bodies, UTF-8, UTC ISO-8601 timestamps.
- Stable opaque IDs; never expose database internals or object-storage keys unnecessarily.
- Cursor pagination for large or frequently changing lists; bounded page sizes and explicit sort order.
- Structured errors: stable `code`, safe `message`, `requestId`; no stack traces.
- Accept and propagate a correlation/request ID.
- Idempotency keys for retryable mutations and upload completion.
- Optimistic concurrency/version checks for edits and review decisions.
- Rate limits and payload limits on authentication, search, upload initiation, and exports.
- Backend owns all authorization, consent, state transitions, data validation, audit, and storage access.

## 3. API capability groups

These are required capability groups, not claims that routes already exist.

| Capability | Minimum contract |
|---|---|
| Identity | current KDA account, role, contributor level, permissions | shared sign-in/out, authorization-code exchange, identity linking, session revocation |
| Platform | health/readiness, aggregate overview, freshness metadata |
| Contributors | paginated search/detail, account status, consent evidence |
| Contributions | list/detail, history, state and provenance |
| Validation | queues, decision history, reasoned decisions |
| Sync | queue metrics, item detail, error history, eligibility-checked retry |
| Audio integrity | declared/verified checksum and size, storage status, receipt |
| Curated dataset | records, immutable revisions, evidence and approvals |
| Releases | manifest, checksum, status, export job |
| Audit | filtered, cursor-paginated append-only events |
| Administration | contributor/account search, role/permission policy, contributor quality history | audited promotion/demotion, account status changes and disablement, Super Admin controls |
| Settings | allowlisted configuration with audited high-risk updates |

Before writing frontend calls, map each capability to an actual server route and OpenAPI operation. Mark absent capabilities as unavailable; do not fabricate data or route names.

## 4. Common response metadata

Successful responses should include a stable `data` shape and `meta` containing `requestId`, server timestamp, and pagination cursor where applicable. Error responses must contain a stable error code and request ID.

Operational dashboards must show:
- source and last refresh time;
- freshness/staleness;
- partial, unavailable, or degraded state;
- whether a value is live, sampled, or aggregated.

Never convert a timeout or missing permission into a plausible zero count.

## 5. Upload and Sync integrity

For each audio item, persist both the client declaration and server verification:

- immutable contribution/client ID and owner binding;
- expected byte size and SHA-256;
- actual verified byte size and SHA-256;
- object storage version/identity or equivalent durable reference;
- consent purpose, policy version, and evidence reference;
- server state, attempts, and failure category;
- durable receipt ID and acknowledgement timestamp.

The server verifies bytes after upload (or through a trusted storage checksum mechanism with equivalent guarantees), validates owner and consent, commits metadata transactionally, and issues a durable receipt only after all required checks pass.

The Android client persists the receipt and `SYNCED` state in Room. Local audio remains intact until the client has confirmed and durably recorded the receipt. A Storage object existing by itself is not proof of a completed contribution.

## 6. Migration compatibility

- Keep Firebase operational during the migration period.
- Maintain one logical account and credential authority across all clients; Admin Panel must not create a separate staff account.
- Use explicit source-system identity mappings; never match accounts by email alone.
- Keep contributorLevel separate from role; reaching a level never grants a security permission automatically.
- Public registration always creates CONTRIBUTOR; role promotion is an explicit audited backend action.
- Use immutable source IDs and idempotent import keys.
- Import consent as append-only events with provenance and original timestamps where available.
- Verify counts, IDs, relationships, file sizes, checksums, consent history, and representative playback.
- Record rejected/ambiguous rows in a migration exception report; never silently discard them.
- Avoid uncontrolled dual writes. Define one writer/authority per data domain during each phase.
- Take tested backups and rehearse restore and rollback before cutover.

## 7. Required quality gates

1. Unit/integration tests for permissions, consent, idempotency, state transitions, and integrity.
2. Contract tests generated from OpenAPI and consumed by Android, Website, and Admin Panel.
3. Migration dry-run with reconciliation report and repeatability proof.
4. Load tests for upload concurrency, large pagination, and queue operations.
5. Backup/restore and rollback rehearsal.
6. Security review including MFA, CSRF, rate limits, audit, and secret handling.
7. Staged rollout with feature flags and explicit stop conditions.

## 8. Stop conditions

Stop rollout and preserve the old path if any of these occur: unexplained record-count/ID mismatch; checksum or byte-size mismatch; consent evidence loss; identity mapping ambiguity; elevated upload failures; missing receipts; data duplication; authorization regression; or inability to restore the previous service.
