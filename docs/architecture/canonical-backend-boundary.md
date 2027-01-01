# Admin Panel canonical backend boundary

**Status:** UI and server API-client foundation only. This document does not imply production connectivity.

## Source of truth

The Admin Panel is an independently deployed operations client. It must use the KDA Canonical Backend's versioned HTTPS API for all platform data and administrative actions.

The backend's PostgreSQL database is the only canonical structured database. The Admin Panel must never connect directly to PostgreSQL, Firebase production resources, or private object storage. It must never maintain its own contributor, contribution, consent, validation, dataset, or audit database.

The backend mediates private media access through narrowly scoped, short-lived authorization. The browser must never receive storage provider credentials.

## Existing foundation

- Next.js App Router and TypeScript shell.
- Server-only canonical API client in `src/lib/server/canonical-api.ts`.
- API origin validation, request IDs, no-store requests, bounded timeouts, safe error parsing.
- OpenAPI 3.1 contract and architecture/security documentation.
- CI definitions for lint, typecheck and production build.

These are foundations, not proof of completed authentication, authorization, or operational functionality.

## Required security model

- Admin and Super Admin are distinct identities/roles, separate from contributor roles.
- Every privileged operation is authorized by the backend on every request.
- The UI may hide unavailable actions but cannot grant or enforce permission.
- No public signup or client-supplied role can create an administrator.
- Production administrator access requires MFA, short-lived sessions, revocation, CSRF/origin protections where cookie sessions are used, throttling, and audit.
- The chosen browser-to-backend session transport must be documented and tested before login UI is enabled. Do not store long-lived bearer tokens in localStorage.
- Sensitive mutations require re-authentication where appropriate, an idempotency key, an audit event, and a reason where the workflow requires one.

## Data integrity and operational UI

- Display only backend-sourced data. Never ship mock metrics as production values.
- Show metric source, observed time, freshness, and partial/unavailable state. An unavailable value is not zero.
- Use server pagination and allowlisted filters/sorts.
- Dataset review decisions require backend-enforced transitions, reasoned decisions, and immutable history.
- Sync tools must show server-observed state and integrity evidence. Never offer a retry that overwrites a different payload or bypasses consent/integrity checks.
- Storage repair, exports, administrator lifecycle and security settings remain disabled until the corresponding backend permission and audit behavior exists.

## Integration sequence

1. Confirm the exact implemented backend routes and schemas; do not infer availability from planned OpenAPI paths.
2. Complete the backend admin session/MFA/permission contract and test it in staging.
3. Integrate health/readiness and current-admin identity, then read-only overview.
4. Add paginated contributors, dataset, validation, sync, storage and audit views as backend capabilities become available.
5. Enable mutations only after server authorization, audit, idempotency, and recovery tests pass.
6. Keep Firebase and legacy Website compatibility explicit until migration reconciliation and go/no-go approval are complete.

## Release gate

If the API is not configured, unavailable, stale, or partially degraded, show that state clearly. Never silently fall back to a separate database, Firebase data, stale cache, or fabricated values while presenting them as canonical.
