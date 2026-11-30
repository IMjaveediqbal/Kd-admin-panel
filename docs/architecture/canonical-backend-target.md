# Canonical Backend Target Architecture

**Decision:** PostgreSQL-backed modular monolith (ADR 0001 accepted). This defines target boundaries; it does not imply deployment or migration is complete.

## Runtime modules

1. **HTTP API:** versioned /api/v1, authentication, request validation, rate limits, correlation IDs, stable error envelope, OpenAPI contract.
2. **Identity:** canonical account IDs, provider identity links, account lifecycle, session/token policy. Contributor and administrator identities remain distinct.
3. **Contribution:** immutable source submissions, stable client IDs, idempotency, ownership, lifecycle transitions.
4. **Consent:** append-only purpose-specific events and revocation/supersession. Evaluate effective consent for exact subject and purpose.
5. **Media:** private object storage, upload sessions, metadata, checksum/size verification, scoped download authorization, retention.
6. **Validation and curation:** review assignments, decisions, immutable curated revisions, provenance, dataset releases.
7. **Administration:** Admin and Super Admin accounts, server-side permission matrix, MFA, security settings, administrative audit.
8. **Audit:** append-only security/business events with actor, action, target, timestamp, correlation ID, outcome, and minimal safe metadata.
9. **Jobs:** durable job/outbox records for imports, verification, exports, notifications, and future processing. Jobs are idempotent, observable, retry-bounded, and dead-letterable.
10. **Observability:** structured logs, metrics, traces, health/readiness, queue age, error categories, storage verification, and backup status.

## Data ownership

PostgreSQL owns canonical structured state and references. Object storage owns binary media. No client receives database credentials. Browser code receives no storage provider credentials. Media access is mediated by backend-issued short-lived scoped authorization.

## Transactions and consistency

- Use PostgreSQL transactions for related structured writes.
- Do not assume a database transaction spans object storage. Use upload-session states and compensating cleanup for abandoned/unreferenced objects.
- Use a transactional outbox for reliable post-commit jobs/events.
- Use unique constraints for stable source IDs and idempotency scopes.
- Preserve immutable revision/provenance history; corrections create new revisions.
- Domain services validate every state transition; clients cannot set arbitrary status values.

## API conventions

- Prefix /api/v1; incompatible changes require a new major contract or an explicitly versioned transition.
- JSON schemas; OpenAPI 3.1 is the contract source.
- Stable cursor pagination, allowlisted filters/sorts, bounded page sizes.
- Standard errors contain machine-readable code, safe message, correlation ID, and retryability; no stack traces/secrets.
- Mutations accept idempotency keys; changed payload with reused key is conflict.
- Operational responses expose authoritative source and freshness where relevant.
- Typed clients derive from the contract; UI components do not invent endpoints.

## Security baseline

Server-side authorization on every request/object operation; deny by default; Admin and Super Admin only initially; MFA before production; CSRF/origin protections for cookie-authenticated mutations; secure HttpOnly cookies; session rotation/revocation; rate limits; least-privilege secrets; encryption in transit/at rest; private storage; encrypted backups; audit privileged mutations and sensitive access; minimize PII in logs.

## Scale and evolution

Start with a modular monolith and separate worker process using shared domain packages. Use connection pooling, measured indexes, bounded job concurrency, object storage for large media, cursor pagination, and partitioning only when volume justifies it. Extract a service only for measured independent scaling, fault isolation, compliance, or team ownership needs.

## Environments and release

Development, staging, and production have isolated databases, buckets, credentials, and API origins. Review schema migrations, plan compatibility, back up before risky changes, and run restore drills. Production cutover follows docs/migration/firebase-to-canonical.md.
