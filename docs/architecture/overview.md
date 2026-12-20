# Architecture Overview

## 1. System topology

```text
KDA Android (offline-first) ─┐
                            ├── HTTPS API / shared backend ── authoritative data store
KD Website ─────────────────┤              │
                            │              ├── identity and authorization
KDA Admin Panel ────────────┘              ├── dataset and validation
                                           ├── sync orchestration/status
                                           ├── object storage and integrity checks
                                           └── audit events and analytics
```

The three clients are independently deployable. They share backend services and canonical data; they do not share frontend code as a requirement.

## 2. Admin Panel application

- Separate web application and deployment.
- Proposed frontend: Next.js App Router + TypeScript.
- Dark-first responsive UI with accessible contrast and keyboard navigation.
- Feature-oriented modules; shared API client, session handling, permission gates, error handling, and design primitives.
- Server-side authorization for every privileged action. Client-side role checks are presentation only.

The frontend framework is a proposed implementation choice, not a reason to migrate or duplicate the backend.

## 3. Backend boundary

The Admin Panel communicates only through versioned HTTPS APIs. It must not:
- connect directly to Firestore, PostgreSQL, or another database;
- use privileged cloud credentials in the browser;
- upload/delete objects by bypassing backend policy;
- treat UI state as authoritative for permissions or Sync status.

The backend owns validation, authorization, state transitions, idempotency, integrity verification, audit logging, and durable acknowledgements.

## 4. Shared identity and roles

One logical KDA account and one credential authority are shared by Android, KD Website, and this separate Admin Panel. A contributor promoted to a privileged role keeps the same account ID, username/email, password, contributions, and consent history. The Admin Panel may use a separate route and UI, but it must not create separate staff credentials or a parallel identity store.

Public registration always creates CONTRIBUTOR. Security roles are assigned explicitly by the backend:

- CONTRIBUTOR — base public account.
- VALIDATOR — peer validation.
- EXPERT — linguistic/cultural verification.
- RESEARCHER — approved research/API access.
- MODERATOR — community safety.
- DATA_STEWARD — metadata and data governance.
- AUDITOR — read-only audit oversight.
- ADMIN — operational Admin Panel access.
- SUPER_ADMIN — administrator lifecycle and platform-wide security controls.

Contributor Level (Level 0, Level 1, Level 2, etc.) is a separate progress metric. It never automatically grants security permissions. SUPER_ADMIN is bootstrap-controlled; ordinary role-management operations cannot grant it. The backend permission matrix is authoritative.

## 5. Core modules

Overview; contributors; dataset browser; validation queue; Sync operations; storage/integrity; analytics/exports; audit log; settings; administrator management.

## 6. Sync safety invariant

The canonical lifecycle is:

`LOCAL_ONLY → QUEUED → UPLOADING → VERIFYING → SYNCED`

Alternate states include `FAILED`, `CONFLICT`, `PAUSED`, and `WITHDRAWN`.

A server acknowledgement is valid only after:
1. The uploaded object is durably stored.
2. SHA-256 and byte size are verified against the client declaration.
3. Contribution metadata and consent evidence are durably committed.
4. The API returns a stable acknowledgement/receipt.
5. Android persists the receipt and `SYNCED` state in its local database.

The Admin Panel may request a safe retry or pause where supported, but cannot mark an item synced, erase source audio, or override consent/integrity checks.

## 7. Reliability and observability

Expose queue age, state counts, retry attempts, last error category, last successful activity, storage verification, and backend health. Avoid exposing secrets or unnecessary personal data. Every administrative mutation must have an audit event and correlation ID.

## 8. Deployment environments

Separate development, staging, and production configuration. Environment-specific API base URLs and public configuration only. Secrets remain in deployment secret storage. Production release requires tests, security review, backup/restore evidence, and rollback instructions.
