# ADR 0001: Canonical backend and gradual platform convergence

- **Status:** Proposed — requires product/technical approval before migration.
- **Date:** 2026-12-01

## Context

KDA Android currently uses Firebase Authentication, Firestore, Firebase Storage, and callable Cloud Functions. The KD Website foundation branch uses Next.js server-side services, PostgreSQL/Prisma, and S3-compatible object storage. They are separate backends today.

The platform needs one consistent API and authoritative dataset for Android, Website, and Admin Panel. Android must remain fully usable offline for data capture and must synchronize safely when connectivity returns.

## Decision drivers

1. No loss of existing contributions, audio, provenance, or consent evidence.
2. Offline-first Android behavior remains unchanged for capture.
3. One authoritative contribution/curation/consent/audit model.
4. Stable, documented, versioned API for all clients.
5. Safe media integrity verification and durable Sync receipts.
6. Low operational complexity for a small team.
7. Scale to large corpora, multiple languages, background processing, exports, and future AI pipelines.
8. Avoid premature microservices and uncontrolled dual-write.

## Options considered

### A. Keep Firebase as the canonical backend

Advantages: closest to the current Android implementation, less immediate Android migration, managed realtime and identity services.

Trade-offs: the Website's PostgreSQL curated dataset, relational provenance, consent events, and release foundation would need to be reworked or maintained as a separate subsystem. Cross-system transactions and complex relational curation need careful design.

### B. Make the Website PostgreSQL modular monolith the canonical backend

Advantages: the Website foundation already contains relational contribution, admin, consent-event, curated revision, provenance, and release models; one server-side domain layer can serve all three clients; relational constraints and transactions suit governance and curated dataset workflows.

Trade-offs: Android must migrate from Firebase callable functions/Firestore writes to versioned APIs; identity and media need a staged migration; PostgreSQL and object storage require operational ownership, backups, monitoring, and recovery planning.

### C. Keep both backends as permanent peer systems

Advantages: minimizes immediate change to each existing client.

Trade-offs: creates two sources of truth, duplicated governance, identity reconciliation, conflicting statuses, cross-system reporting complexity, and ongoing synchronization burden. Not recommended as the long-term architecture.

## Recommendation

Prefer **Option B** as the target architecture: a PostgreSQL-backed modular monolith with a versioned API, private object storage, and durable background workers as needed. Keep Firebase operational as a transitional Android backend until a staged migration is proven.

This recommendation does not authorize an immediate database migration, production cutover, or retirement of Firebase. The current foundation branch must first be reviewed, tested, promoted deliberately, and aligned with the canonical API contract.

## Offline-first guarantee

Choosing PostgreSQL for the canonical server does not make Android online-only:

- Room remains the local source for drafts and queued work.
- Recording and editing continue without Internet.
- WorkManager synchronizes later over a network.
- Local media is retained until server-side byte-size and SHA-256 verification, durable metadata/consent commit, durable receipt, and local receipt persistence are all confirmed.
- Server unavailability never blocks local capture.

## Required decisions before implementation

- Approve or reject Option B.
- Confirm whether Firebase Authentication remains as the identity provider during transition or is replaced later.
- Confirm canonical identity-link and account migration rules.
- Confirm object storage provider/region, lifecycle, backup, and recovery requirements.
- Confirm API versioning and compatibility/deprecation policy.
- Confirm staging and production ownership and release process.

## Migration guardrails

- No big-bang migration.
- No matching identities by email alone.
- No uncontrolled dual-write.
- Use explicit identity mapping and idempotent import jobs.
- Preserve original source records and immutable audit/consent evidence.
- Reconcile counts, IDs, checksums, and consent eligibility before cutover.
- Maintain backups and a tested rollback path.
- Retire old write paths only after parity and operational sign-off.

## Consequences if approved

The Admin Panel, Website, and Android client converge on one canonical API. The Admin Panel remains a separate application and does not connect directly to databases or storage. The backend remains a modular monolith until evidence justifies extracting independent workers/services.
