# Canonical Contribution and Media Sync Protocol

**Invariant:** Never delete local audio until server verification and local Sync confirmation are complete.

## State machine

Primary path: LOCAL_ONLY → QUEUED → UPLOADING → VERIFYING → SYNCED.

Alternate states: FAILED (typed retryable/permanent error), CONFLICT (reconciliation required), PAUSED, WITHDRAWN. Only the backend declares media VERIFIED. Android declares local SYNCED only after persisting the backend receipt.

## Identity and idempotency

- Generate stable local UUIDs for contribution and media asset before upload.
- Each mutation carries an idempotency key scoped to authenticated account, operation, and resource.
- Same key and same payload returns the original outcome; same key with changed payload returns conflict.
- Keep the Room outbox record until receipt persistence succeeds.

## Consent evidence

Capture consent at collection time, not inside the Sync worker. Each event identifies subject/account, contribution/audio scope, purpose, decision and timestamp, notice/policy version and locale, capture channel/evidence, and withdrawal/supersession link. Missing, stale, or ambiguous consent denies the affected processing purpose. Uploading does not imply consent for research, model training, or distribution.

## Upload and verification sequence

1. Android creates a durable local contribution and media manifest containing byte size and SHA-256.
2. Android queues work in Room; WorkManager requires network and valid account context.
3. API authenticates and checks ownership, consent, policy, and idempotency.
4. API creates or returns an upload session and narrowly scoped, short-lived upload authorization.
5. Android uploads to private object storage with resumable recovery where supported.
6. Android calls upload-complete with session, contribution, asset, declared size, checksum, and idempotency key.
7. Backend independently verifies actual object size and SHA-256 using trusted storage semantics or reads the bytes. ETag is not assumed to be SHA-256.
8. Backend validates media constraints and transactionally commits verified asset metadata, contribution state, consent references, and audit event.
9. Backend returns a durable receipt with stable IDs, verified checksum, size, timestamp, and receipt schema version.
10. Android validates the receipt and persists receipt plus SYNCED state in one Room transaction.
11. Local audio cleanup is permitted only under a separately approved retention policy after that transaction is confirmed. Default: retain.

## Failure behavior

- Network interruption: preserve file/outbox; retry with exponential backoff and jitter.
- Expired authorization: request a new scoped authorization without creating a duplicate contribution.
- Existing object with wrong checksum: quarantine/conflict; never mark synced.
- Completion response lost after commit: repeat with same idempotency key and return same receipt.
- Process death/reboot: recover from Room state and upload session.
- Account switch: pause old-account jobs; never upload under another account.
- Consent withdrawal: stop pending work, notify backend, preserve required audit evidence, and apply purpose-specific retention policy.
- Permanent validation failure: actionable error and manual resolution; no infinite retry.
- Backend outage: local recording remains available.

## Minimum receipt fields

Receipt schema version; canonical contribution and asset IDs; source/client contribution ID; canonical account ID; verified SHA-256 and byte size; verification timestamp; metadata/consent commit reference; server receipt ID; idempotency outcome. Receipt is an acknowledgement, not a bearer credential or waiver of later consent withdrawal.

## Security

Private buckets only; short-lived object-scoped authorization; server ownership and purpose checks; no cloud credentials in Android/browser; redact tokens and signed URLs; audit privileged retries, pauses, conflict resolution, and retention; rate-limit upload session creation/completion; validate actual file properties.

## Required tests

Offline capture during API/storage outage; no local deletion before receipt; wrong checksum/size rejection; existing object with wrong bytes; duplicate completion returns same receipt; lost response recovery; process kill/reboot; token expiry; account switch; consent withdrawal before/during/after upload; conflicts and permanent failures; local receipt persistence failure; backend outage does not block recording.

## Operational signals

Queue depth/age, attempts, state counts, upload throughput, verification latency/failures, checksum mismatches, receipt persistence failures (client telemetry), orphan objects, and last successful Sync. Include source/freshness/correlation IDs without exposing personal content.
