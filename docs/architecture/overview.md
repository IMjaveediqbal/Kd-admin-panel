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

## 4. Shared identity and progressive authorization

- One canonical person account and credential is used across KDA Android, KD Website, and KDA Admin Panel.
- Public registration creates only CONTRIBUTOR at contributorLevel 0.
- Contributor levels represent progress; they never grant permissions.
- ADMIN promotes the existing account to operational roles. SUPER_ADMIN controls ADMIN appointments and bootstrap-level governance.
- The Admin Panel is a separate website and deployment. It is not an Android screen.
- Each application may maintain its own host-only session, but every session resolves to the same canonical identity.
- The backend checks current roles and permissions on every privileged operation. The Admin Panel does not maintain a second person identity store.

See [ADR 0002](../decisions/0002-unified-identity-progressive-authorization.md) for the complete role matrix, authority boundaries, SSO/session model, and legacy identity migration rules.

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
