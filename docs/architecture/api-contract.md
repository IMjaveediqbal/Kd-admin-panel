# Shared Backend API Contract

This document defines the integration contract the Admin Panel expects. It is a proposal until reconciled with the existing KDA Functions and KD Website backend. Do not implement endpoints by assumption: map each capability to the real backend, document gaps, then version the API.

## Principles

- HTTPS only; versioned routes (for example, `/api/v1`).
- Backend is authoritative for identity, roles, permissions, dataset state, consent, and Sync.
- Browser never receives service-account credentials or direct database credentials.
- Stable resource IDs, ISO-8601 UTC timestamps, structured errors, pagination, and correlation IDs.
- Mutations use idempotency keys where retries could duplicate work.
- Every privileged mutation is authorized and audited server-side.

## Proposed endpoint groups

| Area | Read operations | Mutations |
|---|---|---|
| Session | current administrator, permissions | login/logout, session renewal |
| Overview | health, aggregate counts, recent events | — |
| Contributors | paginated list, detail, consent status | permitted account actions |
| Dataset | search, record detail, versions | review/approve/reject with reason |
| Validation | queue, history, quality metrics | submit validation decision |
| Sync | queue, item detail, error history | retry, pause/resume where safe |
| Storage | aggregate usage, integrity status | controlled repair workflow, if supported |
| Analytics | aggregate metrics | export job creation |
| Audit | filtered, paginated events | — |
| Administration | admin list, role/permission matrix | invite/disable/role changes by authorized actor |
| Settings | safe configuration view | tightly scoped, audited updates |

## Common response envelope

Successful response:

```json
{
  "data": {},
  "meta": {
    "requestId": "opaque-correlation-id",
    "timestamp": "2026-12-01T00:00:00Z"
  }
}
```

Error response:

```json
{
  "error": {
    "code": "PERMISSION_DENIED",
    "message": "The requested operation is not permitted.",
    "requestId": "opaque-correlation-id"
  }
}
```

Do not return stack traces, credentials, storage tokens, or sensitive internal details to the browser.

## Sync item minimum fields

- `contributionId`: stable immutable identifier
- `ownerId`: pseudonymous/internal contributor identifier
- `collection` and `recordType`
- `state`: server-observed state
- `declaredSizeBytes`, `verifiedSizeBytes`
- `declaredSha256`, `verifiedSha256` (or verification result)
- `attemptCount`, `lastAttemptAt`, `lastErrorCode`
- `createdAt`, `updatedAt`, `acknowledgedAt`
- `consentVersion` and consent evidence reference (never infer consent from a UI checkbox)

## Safe retry contract

A retry request must identify the contribution and carry an idempotency key. The backend rechecks ownership, consent, object integrity, current state, and retry eligibility. Retrying must not overwrite a different payload or silently resolve a conflict. Return the current authoritative state and request ID.

## Sync acknowledgement

The API must not report `SYNCED` until object bytes and size have been verified, metadata and consent evidence are durably committed, and a durable receipt is available. Android must persist that receipt locally before it can consider local media eligible for any retention-policy action.

## Compatibility workflow

1. Inventory existing Cloud Functions and Website API routes.
2. Map each route to this contract and record differences.
3. Add missing capabilities in the shared backend, not as frontend workarounds.
4. Publish OpenAPI/schema and contract tests.
5. Integrate the Admin Panel against a mocked contract in development, then staging.
