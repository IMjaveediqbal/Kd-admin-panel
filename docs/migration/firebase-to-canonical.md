# Firebase to Canonical Backend Migration Plan

**Status:** Approved target plan; execution gated by repository and environment verification.

## Safety invariants

1. No contribution, audio, consent, provenance, or audit evidence is discarded.
2. Every imported entity retains source system and source identifier.
3. Identity links are explicit and verified; email equality is never sufficient.
4. Every migration operation is idempotent and resumable.
5. Each cohort has one authoritative writer at a time.
6. Android capture remains available offline.
7. Local audio is retained until the complete server-verification and local-receipt protocol succeeds.
8. Consent is purpose-specific, subject-scoped, versioned, and revocable; ambiguous consent is denied for the affected purpose.
9. Rollback never silently loses writes accepted during migration.

## Target topology

KDA Android, KD Website, and KDA Admin Panel call the versioned HTTPS API. Domain services use PostgreSQL for canonical structured state, private object storage for media, durable jobs/workers for long-running tasks, and observability for operations. Firebase is a transitional adapter/import source, not a permanent peer source of truth.

## Phases and exit gates

### Phase 0 — Revalidate source and environment

- Record exact commit SHAs for Android main, Website main, Website foundation, and Admin Panel main.
- Compare Website foundation with main; review full diff/history before promotion.
- Inventory Firebase Auth providers, custom claims, Functions, Firestore collections/indexes/rules, Storage paths/rules, App Check, and deployed versions.
- Inventory Website routes, Prisma schema/migrations, tests, object storage configuration, deployment environments, and secret references (never print secret values).
- Identify production data volumes and owners through authorized environment access.

**Exit:** all data sources, write paths, identity providers, and deployment targets are known. No live migration in this phase.

### Phase 1 — Canonical domain and API contract

- Define canonical account IDs and provider identity links.
- Define contribution, media asset, consent event, review decision, curated revision, release, audit, and Sync receipt schemas.
- Map legacy statuses while retaining original source status and migration provenance.
- Publish OpenAPI 3.1 schemas under /api/v1 and a compatibility/deprecation policy.
- Add contract tests; define correlation IDs, idempotency, pagination, filtering, stable error envelope, rate limits, and version negotiation.

**Exit:** contract tests and legacy mappings reviewed. No client cutover.

### Phase 2 — Media integrity and Sync protocol

- Issue scoped, short-lived upload authorization for private storage.
- Persist declared byte size, SHA-256, media type, object key, and upload attempt identity.
- Verify actual object size and SHA-256 server-side; do not trust client checksum alone. Do not assume an ETag is SHA-256.
- Commit contribution metadata and consent evidence transactionally after verification.
- Return a stable receipt with contribution ID, asset ID, checksum, size, verification time, and receipt version.
- Android persists receipt and SYNCED state in one Room transaction before local cleanup.
- Add resumable/recoverable upload and replace hardcoded consent with captured purpose/policy evidence.

**Exit:** integration tests prove no premature local deletion, no false SYNCED state, and idempotent retries.

### Phase 3 — Canonical backend staging

- Promote Website foundation only through reviewed PRs and tests; never blindly replace main.
- Configure isolated staging PostgreSQL and private object storage.
- Apply reviewed Prisma migrations from a clean database and test upgrades.
- Add Admin/Super Admin server permissions, MFA, CSRF/origin protection, rate limiting, and audit coverage.
- Add backups, restore drills, retention policy, monitoring, and runbooks.

**Exit:** staging passes security, integration, backup/restore, and observability checks.

### Phase 4 — Historical backfill

- Snapshot a defined source cohort and record export timestamp/counts.
- Import identity links, contributions, consent evidence, and media metadata in dependency order.
- Copy media using a resumable manifest; verify size and SHA-256 at destination.
- Use deterministic source-to-canonical mappings and idempotency keys.
- Reconcile counts, IDs, checksums, missing objects, duplicates, consent, and storage references.
- Quarantine conflicts for human review; never silently choose a winner.

**Exit:** all in-scope records accounted for; exceptions documented and approved. No destructive source deletion.

### Phase 5 — Controlled cohort cutover

- Start with internal/test accounts, then a small opt-in pilot, then expand gradually.
- Assign each cohort one authoritative write path using explicit routing/feature flags.
- Keep legacy reads for unmigrated cohorts.
- Monitor upload success, verification failures, queue age, duplicates, consent conflicts, API latency, and support incidents.
- Pause expansion when agreed thresholds are breached; reconcile each cohort before expanding.

**Exit:** each cohort meets approved parity and reliability thresholds for an agreed observation window.

### Phase 6 — Full cutover and Firebase retirement

- Migrate remaining eligible accounts and contributions.
- Disable legacy writes only after final reconciliation and sign-off.
- Retain Firebase exports/backups and read-only evidence for the approved retention period.
- Remove legacy secrets/rules only after dependency checks.
- Decommission only after restore, consent, security, and operational approval.

**Exit:** canonical backend is sole writer; Firebase retirement separately approved.

## Rollback strategy

Before cutover, discard staging changes without production impact. During pilot, route a cohort back only if canonical writes can be reconciled; never point clients backward and lose accepted canonical writes. Maintain a migration ledger containing source ID, canonical ID, cohort, operation, status, checksum, and timestamps. Prefer forward repair for accepted canonical writes. Keep immutable exports and tested restore points.

## Required evidence

Source/destination counts; identity links and ambiguous cases; media counts/bytes/checksum matches; consent events and revocations; idempotency outcomes; Sync receipt and retention test results; API latency/errors; backup restore result and recovery evidence.

## Production go/no-go

- [ ] Exact SHAs and deployment owners recorded.
- [ ] API contract and tests approved.
- [ ] Identity provider and identity-link policy approved.
- [ ] Consent mapping and deny-by-default behavior verified.
- [ ] Server checksum/size verification and durable receipt proven.
- [ ] Android receipt persistence and retention tests pass.
- [ ] Cohort reconciliation has no unexplained differences.
- [ ] Backup/restore drill passed.
- [ ] Admin/Super Admin, MFA, CSRF, rate limits, and audit reviewed.
- [ ] Monitoring, support, and rollback runbooks ready.
- [ ] Product/technical owner approves cutover.

## Open implementation decisions

Firebase Authentication retention versus replacement; canonical storage provider/region/encryption/lifecycle; production hosting and PostgreSQL owner; numeric SLOs, pilot size, observation window; legal/consent retention requirements.
