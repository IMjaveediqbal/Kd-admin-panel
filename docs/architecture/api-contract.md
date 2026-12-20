# Shared Backend API Contract

**Status:** Canonical target approved; route inventory and OpenAPI implementation are still required. This is not proof that the listed endpoint groups already exist.

## Principles

- HTTPS only; versioned routes under /api/v1.
- Backend is authoritative for one shared identity, credentials, roles, contributor level, permissions, dataset state, consent, and Sync.
- Public self-registration creates CONTRIBUTOR only. Promotion changes the same account; contributor level never grants a security role automatically.
- Admin Panel uses the same account credentials through a server-side BFF/session exchange; no separate AdminUser password domain.
- Browser never receives service-account credentials or direct database credentials.
- Stable resource IDs, ISO-8601 UTC timestamps, structured errors, pagination, and correlation IDs.
- Mutations use idempotency keys where retries could duplicate work.
- Every privileged mutation is authorized and audited server-side.
- The Admin Panel integrates only with the canonical API; it does not read Firebase or PostgreSQL directly.

## Required capability groups

| Area | Read operations | Mutations |
|---|---|---|
| Identity/session | current KDA account, roles, permissions, contributor level | shared sign-in/out, authorization-code exchange, renewal, revocation, identity linking |
| Overview | health, aggregate counts, recent events | — |
| Contributors | paginated list, detail, consent status | permitted account actions |
| Dataset | search, record detail, revisions | review/approve/reject with reason |
| Validation | queue, history, quality metrics | submit validation decision |
| Sync | queue, item detail, error history | safe retry, pause/resume where supported |
| Storage | usage, integrity status | controlled repair if supported |
| Analytics | aggregate metrics | export job creation |
| Audit | filtered, paginated events | — |
| Administration | account search, role/permission matrix, contributor level and quality history | audited role changes, account status changes and disablement by authorized actor |
| Settings | safe configuration view | tightly scoped audited updates |

These are capability requirements. Before implementation, map each to an existing Website route or implement it in the canonical backend. Never invent a frontend endpoint or present a placeholder as live data.

## Common response envelope

Success fields: data object; meta.requestId correlation ID; meta.timestamp in UTC.

Error fields: error.code; safe error.message; error.requestId.

Do not return stack traces, credentials, storage tokens, or sensitive internal details to the browser.

## Sync item minimum fields

- contributionId: stable immutable identifier
- ownerId: pseudonymous/internal contributor identifier
- collection and recordType
- state: server-observed state
- declaredSizeBytes and verifiedSizeBytes
- declaredSha256 and verifiedSha256 (or explicit verification result)
- attemptCount, lastAttemptAt, lastErrorCode
- createdAt, updatedAt, acknowledgedAt
- consentVersion and consent evidence reference

## Safe retry contract

A retry identifies the contribution and carries an idempotency key. The backend rechecks ownership, consent, object integrity, current state, and retry eligibility. Retrying must not overwrite a different payload or silently resolve a conflict. Return authoritative state and request ID.

## Sync acknowledgement

The API must not report SYNCED until object bytes and size are verified, metadata and consent evidence are durably committed, and a durable receipt is available. Android persists that receipt locally before media is eligible for any retention-policy action. See [Sync integrity protocol](sync-integrity-protocol.md).

## Compatibility workflow

1. Inventory Firebase Functions, Firestore rules/collections, Storage rules/paths, and Website API routes.
2. Map each real route to this contract and record differences.
3. Implement missing capabilities in the shared backend, not frontend workarounds.
4. Publish OpenAPI 3.1 schemas and contract tests.
5. Integrate Admin Panel against staging only after authentication, permissions, and contract tests pass.
