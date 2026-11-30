# Existing Platform Integration Audit

**Audit date:** 2026-12-01  
**Repositories inspected:** KDA Android `main`; KD Website `architecture/platform-foundation` and `main`.  
**Scope:** Repository structure, integration boundaries, identity, contribution lifecycle, media upload, Sync safety, administration, and readiness for the separate Admin Panel.  
**Important:** This was a read-only source audit. No changes were made to the Android or Website repositories, and no deployment or live database was inspected.

## Executive finding

The product boundaries are appropriate, and both existing projects contain useful production-minded work. However, the platform does **not yet have one shared backend**.

- Android currently uses Firebase Authentication, Cloud Firestore, Firebase Storage, and callable Cloud Functions.
- The Website `architecture/platform-foundation` branch uses Next.js server routes, PostgreSQL/Prisma, and S3-compatible object storage.
- These are two independent backend/data systems with different identity IDs, contribution schemas, status vocabularies, consent models, storage keys, and administrative identities.

The new Admin Panel must not connect to both systems ad hoc or pretend they are already unified. A canonical backend/API and a controlled migration/compatibility plan are required before operational dashboards can present a trustworthy single view.

## Repository snapshots inspected

### KDA Android

- Repository: `IMjaveediqbal/Khowar-detaset-android-`
- Branch: `main`
- inspected HEAD: `e68a92ce131db0d074d25d5c7e5f66cd75857dfc`
- Stack: Kotlin/Jetpack Compose, Room, WorkManager, Firebase Auth, Firestore, Storage, Functions.
- Relevant implementation: `DatasetSyncWorker.kt`, `KhowarRepository.kt`, Room DAOs/entities, `functions/src/index.ts`, Firestore and Storage rules.

### KD Website

- Repository: `IMjaveediqbal/KD-website-`
- Branch inspected: `architecture/platform-foundation` (not `main`)
- Stack: Next.js App Router, TypeScript, PostgreSQL, Prisma, S3-compatible object storage.
- Includes admin login/session APIs, contribution and audio APIs, validation, source-to-curated dataset foundations, consent event models, audit records, and tests.
- The inspected foundation branch is not the same as the current `main` branch. It must be reviewed and deliberately integrated/released; do not assume the main deployment has these capabilities.

## What is already strong

### Android

- Offline-first local Room storage and a durable outbox pattern exist.
- WorkManager schedules connected-network Sync and supports retry.
- Stable contribution IDs and backend idempotency checks reduce duplicate submissions.
- App-private audio files are used for local recordings.
- Consent withdrawal and server-side review/governance workflows exist.
- Firebase callable Functions enforce authentication, App Check, role checks, validation, and transactional metadata writes.
- Android README documents development and pilot verification.

### Website foundation branch

- The modular-monolith decision is sensible for the current team and product stage.
- Route handlers and server-only modules separate HTTP concerns from domain logic.
- PostgreSQL/Prisma schema has contributions, audio metadata, admin identities/sessions, audit, consent events, curated revisions, provenance, and dataset release structures.
- Admin sessions use random opaque tokens stored as hashes, HttpOnly cookies, SameSite Strict, and an eight-hour expiry.
- Login throttling, trusted-origin checks, server-side admin session validation, and audit events are present.
- Audio objects are private and accessed through signed URLs.
- The source-submission versus curated-record/revision boundary is a strong long-term data-governance design.
- Consent is modeled by purpose and exact subject; missing consent is denied by the documented policy.

## Critical integration gaps

### 1. Two independent sources of truth

| Concern | Android/Firebase | Website foundation/PostgreSQL |
|---|---|---|
| Identity | Firebase UID | Prisma User ID and separate AdminAccount ID |
| Structured records | Firestore collections | PostgreSQL Contribution and curated models |
| Media | Firebase Storage | S3-compatible object storage |
| Server API | Firebase callable Functions | Next.js route handlers/server services |
| Consent | Firebase consent documents and record flags | Append-only purpose-specific ConsentEvent |
| Review state | e.g. SUBMITTED/APPROVED/REJECTED | e.g. SUBMITTED/VALIDATED/NEEDS_CORRECTION |
| Admin identity | Firebase roles/custom claims | Separate AdminAccount/AdminSession |

These systems cannot safely be joined by matching email addresses or display names. Identity mapping must use an explicit verified migration/identity-link process.

### 2. Android media verification is insufficient for the required retention guarantee

In the inspected `DatasetSyncWorker.kt`:

- The client checks whether the remote Storage object exists.
- If it exists, the client skips uploading it.
- The callable `submitDataset` is then invoked.
- The client marks the Room outbox item `SYNCED` when the callable returns.

In the inspected Firebase `submitDataset` implementation:

- It checks the expected media path and ownership.
- It reads object metadata and checks a content-type prefix.
- It does not verify the uploaded byte size against a declared size.
- It does not verify SHA-256 against a client-declared checksum.
- Its idempotent existing-record response is based on owner and record fingerprint; it does not establish that the remote object bytes are intact.

This does not yet meet the agreed invariant: local audio is retained until the server verifies object bytes and size, commits contribution/consent metadata, returns a durable receipt, and Android persists that receipt and the SYNCED state.

### 3. Consent is hardcoded in Android Sync

The inspected worker sends `consent=true` and `consentVersion="1.0"` for each queued submission. The Firebase function accepts those values. A production-grade system must bind consent to the actual contribution/audio, purpose, policy version, and user decision captured at collection time. A boolean supplied by the client during upload is not sufficient evidence.

The Website branch's purpose-specific `ConsentEvent` model is a stronger direction, but it must be reconciled with Android capture UX and the Firebase records before it can be treated as canonical.

### 4. API contracts and lifecycle vocabularies differ

Firebase Functions and Website routes currently use different request shapes, IDs, status values, and authorization assumptions. A mapping layer and versioned contract are needed. The Admin Panel must display canonical server state, not combine raw fields with guessed translations.

### 5. Admin role model needs an explicit decision

The Website foundation has a separate AdminAccount and AdminSession, but the inspected AdminAccount model has status and identity fields without the agreed Admin/Super Admin role field. Android's Firebase backend currently has a broader role policy. The new Admin Panel must use a separate, server-enforced two-role administrative policy initially; do not infer admin power from a contributor role or from a frontend flag.

### 6. Website foundation branch is not main

The foundation branch contains substantial architecture and security work, but the repository's `main` branch has a different, smaller tree. The team must decide how to promote and deploy that branch. The Admin Panel should integrate against a stable API contract, not against an assumed deployment.

## Recommended target architecture

Adopt a **single canonical backend/API boundary**, with the Website's modular-monolith/PostgreSQL foundation as the preferred target for the canonical structured dataset, consent ledger, curated records, releases, and Admin operations.

This is a target-state recommendation, not a claim that migration is complete. The Firebase backend should remain operational for the Android app during a controlled transition. Avoid a risky big-bang migration.

### Target topology

```text
KDA Android ───────────────┐
KD Website ────────────────┼── Canonical versioned API / domain services
KDA Admin Panel ───────────┘                 │
                                             ├── PostgreSQL: identity links, records,
                                             │   consent, validation, audit, releases
                                             ├── Private object storage: audio/images
                                             ├── Durable jobs: verification, processing,
                                             │   exports, indexing, notifications
                                             └── Observability: metrics, traces, alerts
```

The backend is modular-monolith first. Separate workers/services may be introduced when workload and operational evidence justify them. Do not introduce microservices merely for fashion.

### Migration/compatibility strategy

1. Inventory and document Firebase Functions, Firestore collections/rules, Storage paths/rules, Website routes, Prisma models, and current deployments.
2. Define canonical IDs and explicit identity-link records. Never match accounts by email alone.
3. Publish API schemas and contract tests for authentication, contribution submission, media upload completion, consent, review, Sync status, and audit.
4. Implement a compatibility adapter/ingestion path so Android can migrate incrementally without losing offline functionality.
5. Use a staged, idempotent backfill with record counts, checksums, reconciliation reports, and rollback/dual-read strategy. Avoid uncontrolled dual-write.
6. Move Android to the canonical API only after staging tests prove offline queue, retry, process death, account switching, consent withdrawal, and media integrity.
7. Retire Firebase write paths only after parity, backup, reconciliation, and release gates pass.

## Admin Panel integration requirements

The Admin Panel should call the canonical backend API only. It must not:
- read Firestore or PostgreSQL directly;
- carry Firebase Admin SDK or cloud storage credentials in browser code;
- merge two data stores in frontend components;
- fabricate counts or Sync status when a source is unavailable;
- expose a retry action that bypasses ownership, consent, integrity, or idempotency checks.

The dashboard must show data source, last refresh, freshness, and partial/unavailable status for every operational metric.

Initial Admin Panel roles remain **Admin** and **Super Admin**. The backend owns the permission matrix. Super Admin-only actions include administrator provisioning, role changes, and security-sensitive settings. Both roles require MFA before production release.

## Production-readiness blockers

- [ ] Canonical backend/API ownership and deployment decision.
- [ ] Explicit Firebase-to-canonical identity mapping and migration plan.
- [ ] Canonical contribution/status/consent schemas and API contracts.
- [ ] Server-side media SHA-256 and byte-size verification.
- [ ] Durable Sync receipt and Android local receipt persistence.
- [ ] Replace hardcoded upload consent with contribution/audio-scoped consent evidence.
- [ ] Safe resumable/retryable upload behavior and failure classification.
- [ ] Admin/Super Admin role enforcement and MFA.
- [ ] Contract, integration, E2E, migration, and backup/restore tests.
- [ ] Staging parity and reconciliation evidence before production cutover.

## Recommended next engineering sequence

1. **Backend contract and ADR:** confirm canonical target, identity strategy, API versioning, and storage strategy.
2. **Sync safety first:** close checksum/size/receipt/consent gaps in the Android-to-server flow.
3. **Admin foundation:** scaffold the separate Next.js application with typed API client, session boundary, design system, CI, and no fake production data.
4. **Read-only overview:** connect health and aggregate endpoints once available; display source/freshness.
5. **Operational modules:** Sync queue, dataset review, contributors, storage, analytics, audit, settings.
6. **Migration and release:** staged migration with reconciliation, security review, and operational runbooks.

## Limitations of this audit

This was a source-code/repository inspection only. It did not inspect production cloud projects, deployed function versions, live database contents, storage bucket policies, environment secrets, billing, traffic, or deployment configuration. Those require separate authorized environment checks. All findings should be revalidated against the exact release commit before production decisions.


## Revalidation notes for the accepted Option B implementation

A follow-up read of the current Website foundation routes and Android main branch confirms these implementation details:

- Website foundation already has admin login, logout, current-admin, moderation-decision, and contributor status APIs under legacy unversioned route paths. These are useful capabilities, but they are not yet a published shared /api/v1 contract.
- The current AdminAccount schema has no ADMIN/SUPER_ADMIN role field. getCurrentAdmin returns identity fields only, and the inspected moderation and contributor-status routes authenticate an administrator without applying a two-role permission matrix. This is a production blocker for the approved Admin/Super Admin model.
- The existing admin session cookie is host-only. A separately hosted Admin Panel cannot assume it will receive the Website's cookie. See the Admin Identity, Roles, and Session Boundary design.
- Android's current sync worker is at app/src/main/java/com/example/data/remote/DatasetSyncWorker.kt. It uploads to Firebase Storage, skips upload if the remote object exists, calls submitDataset with consent=true and consentVersion=1.0, then marks the local outbox item SYNCED. This still lacks server-side SHA-256/size verification and a durable receipt persisted by Android.
- Android's local database and WorkManager remain the correct offline capture foundation; migration must replace the remote transport incrementally without making capture depend on network availability.

These are source-level observations only. They do not establish deployed behavior, live database state, or production security configuration.
