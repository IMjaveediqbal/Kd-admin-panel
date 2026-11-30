# KDA Admin Panel

A separate, dark-mode administration application for the Khowar Dataset ecosystem.

## Product boundaries

- **KDA Android**: offline-first contributor data collection.
- **KD Website**: public-facing website and contributor-facing web experiences.
- **KDA Admin Panel**: privileged operational interface for dataset governance and platform administration.
- **Shared backend/API**: the single source of truth for identity, authorization, contributions, validation, storage metadata, synchronization state, audit events, and analytics.

The Admin Panel must not create a second dataset or connect directly to production databases or object storage. All privileged operations go through authenticated, authorized backend APIs.

## Initial decisions

- Separate GitHub repository and separately deployable web application.
- Dark administration interface.
- Initial roles: **Admin** and **Super Admin**. Authorization is enforced by the backend; hiding UI controls is not security.
- Complete operational scope, delivered incrementally.
- API-first integration. Do not assume or duplicate the backend's database technology.
- Offline-first collection remains an Android responsibility. The Admin Panel provides operational visibility and safe, audited controls for synchronization.

## Core modules

1. Overview and platform health
2. Contributors and administrator accounts
3. Dataset records and review queues
4. Validation and quality control
5. Sync operations and failure investigation
6. Storage and integrity monitoring
7. Analytics and exports
8. Audit log
9. Platform settings and access control

## Non-negotiable Sync safety rule

**Never delete local audio merely because an upload started or a remote object exists.** Android may consider audio safe to remove only after the server verifies the uploaded bytes (SHA-256 and size), durably records the contribution, returns an acknowledgement, and Android persists the successful state locally. The Admin Panel must never provide a control that bypasses this rule.

## Development status

This repository is at the foundation stage. The first commits define product boundaries, architecture, API expectations, security requirements, and an implementation sequence. Runtime application code will follow those contracts.

See:
- [Architecture](docs/architecture/overview.md)
- [API contract](docs/architecture/api-contract.md)
- [Security model](docs/security/security-model.md)
- [Implementation roadmap](docs/roadmap/implementation.md)

## Local development

Runtime setup instructions will be added with the application scaffold. Never commit credentials, service-account keys, production data, or real contributor audio.
