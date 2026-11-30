# ADR 0001: Canonical backend and gradual platform convergence

- **Status:** Accepted
- **Decision date:** 2026-12-01
- **Target:** PostgreSQL-backed modular monolith, versioned HTTPS API, private object storage.

## Decision

**Canonical Backend Option B is approved.** The KD Website PostgreSQL/Prisma modular-monolith foundation is the preferred starting point, subject to fresh code review, tests, security review, and deliberate promotion from its foundation branch. Approval selects the target architecture; it does not claim that branch is production-ready or deployed.

The three applications remain separately deployable: KDA Android (offline-first capture, Room, WorkManager), KD Website (public and contributor workflows), and KDA Admin Panel (separate dark-first administration). All use one canonical backend/API and authoritative dataset. The Admin Panel never connects directly to PostgreSQL, Firebase, or object storage.

## Options

- **A — Firebase canonical:** rejected because relational curation, provenance, consent, and release workflows would need rework or permanent complexity.
- **B — PostgreSQL modular monolith canonical:** approved. Reuses the Website foundation's relational model; requires staged Android identity, API, and media migration.
- **C — Permanent peer backends:** rejected as a target because it creates two sources of truth and duplicated governance.

## Target architecture

- PostgreSQL owns canonical structured records, identity links, consent evidence, validation, curation, provenance, releases, admin accounts, and audit events.
- Private object storage holds binary media; PostgreSQL stores metadata, checksums, verification state, and references.
- A versioned HTTPS API is the only client boundary.
- Domain services enforce authorization, validation, consent, state transitions, idempotency, audit, and durable acknowledgements.
- Durable background jobs handle verification, imports, exports, and future processing. Start as a modular monolith plus worker; extract services only when evidence justifies it.
- Firebase remains transitional until migration gates pass.

## Identity decision boundary

Use stable canonical account IDs and explicit provider identity links, including Firebase UID. Never auto-merge by email. Preserve provider subject, issuer, verification evidence, linking actor/time, and migration provenance. Whether Firebase Authentication remains the identity provider during transition or is replaced later remains open and must be decided before account cutover. Contributor and admin identities remain distinct. Initial admin roles are Admin and Super Admin, enforced server-side.

## Offline-first guarantee

PostgreSQL does not make Android online-only. Room remains the local store; recording and drafts continue offline; WorkManager syncs later. Local audio is retained until server-side byte-size and SHA-256 verification, durable contribution and consent commit, durable receipt return, and successful local receipt/state persistence.

## Storage decision boundary

Use private object storage behind backend-issued, short-lived, object-scoped authorization. Select provider, region, encryption, lifecycle, versioning, backup, restore, retention, and deletion policy before production. Existing S3-compatible implementation is the starting point, not a final provider commitment.

## Migration guardrails

1. No big-bang cutover.
2. No identity matching by email alone.
3. No uncontrolled dual-write.
4. Preserve original Firebase IDs and source evidence.
5. Use explicit identity links and idempotent import jobs.
6. Reconcile counts, IDs, checksums, consent eligibility, and storage references.
7. One authoritative writer per migrated cohort.
8. Maintain tested backups, restore evidence, rollback steps, and a migration ledger.
9. Retire old write paths only after parity, monitoring, support, and owner sign-off.

## Approval does not authorize

This decision does not authorize production migration, destructive changes, Firebase shutdown, public launch, or selection of an unreviewed storage provider. Each requires explicit release gates and evidence.
