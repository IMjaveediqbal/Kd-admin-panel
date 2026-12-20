# ADR 0002: One shared KDA identity and progressive authorization

- **Status:** Accepted
- **Decision date:** 2026-12-20
- **Supersedes:** The separate contributor/admin identity statement in ADR 0001. It does not replace Canonical Backend Option B.

## Context

KDA Android, KD Website, and KDA Admin Panel are separate applications. The current implementation contains multiple identity mechanisms: Firebase identities for Android, KD Website user/password sessions, and a separate canonical-backend AdminUser/AdminSession model. This does not satisfy the product requirement that a contributor promoted to a privileged role must keep the same account and credentials.

## Decision

KDA will use **one logical account per person and one shared credential authority** across all three applications.

- Public self-registration creates only CONTRIBUTOR.
- The same account can be promoted to VALIDATOR, EXPERT, RESEARCHER, MODERATOR, DATA_STEWARD, AUDITOR, or ADMIN.
- Promotion changes authorization metadata, not account identity or credentials.
- SUPER_ADMIN is established through controlled bootstrap and cannot be self-assigned or granted by ordinary role-management clients.
- The Admin Panel remains a separate web application and deployment, but authenticates the same account through the shared identity/session service.
- The backend remains authoritative for role assignment, permission checks, account status, sessions, and audit history.

## Contributor progression is not authorization

A contributorLevel field represents achievement (Level 0, Level 1, Level 2, and later levels). It is not a security role. Quality metrics may support promotion recommendations, but no numeric level automatically grants privileged permissions. A role change requires explicit backend authorization and an audit reason.

## Identity and migration strategy

Canonical Backend Option B remains approved. PostgreSQL is the target authoritative store; Firebase remains transitional until staged migration gates pass.

1. Inventory the existing KD Website User/Session, Firebase provider identities, canonical Contributor, and legacy AdminUser/AdminSession records.
2. Define one canonical account model and provider identity-link table. Preserve source IDs, provider issuer/subject, verification evidence, linking actor/time, and migration provenance.
3. Do not merge accounts by email alone. Require proof of control of both identities or a controlled, audited operator procedure.
4. Migrate existing admin credentials only through a reviewed, secure account-linking or credential migration flow. Never ask users to create a second staff password.
5. Provide one shared login/session service and server-side BFF integration for the Admin Panel.
6. Keep existing Firebase and Website login paths during staged migration; use one authoritative writer per cohort and explicit rollback gates.
7. Remove legacy parallel identity/session models only after reconciliation, security review, and production migration approval.

## Security requirements

- Password hashes use a modern password-hashing algorithm and are never returned to clients.
- Sessions are opaque, revocable, hashed at rest, and checked against current account status and permissions.
- Admin Panel uses a server-side BFF and HttpOnly, Secure, SameSite cookies; no tokens in localStorage or browser bundles.
- MFA is required before production Admin Panel access; high-risk actions require step-up authentication.
- Deny by default. UI route guards are advisory.
- Every privileged role change and administrative mutation is audited.
- No direct client writes to role records, custom claims, protected dataset state, or audit events.

## Role boundaries

- CONTRIBUTOR is the only public registration role.
- ADMIN manages operational roles within the approved permission matrix.
- SUPER_ADMIN controls administrator appointment and security-sensitive system settings.
- SUPER_ADMIN cannot be assigned through ordinary app/API role management.
- AUDITOR is read-only for audit oversight.
- Contributor level never grants security permissions.

## Consequences

- Admin Panel authentication must be redesigned to use the shared identity service.
- Canonical backend must converge the contributor and admin identity models.
- KD Website and Android must use the same logical account after staged identity linking.
- Existing AdminUser records become migration inputs, not a second permanent identity domain.
- Production Admin Panel authentication remains disabled until MFA, session security, account reconciliation, and authorization tests pass.

## Explicit non-goals

This decision does not authorize a big-bang Firebase shutdown, destructive identity merge, automatic email-based account linking, production Admin Panel launch, or automatic promotion based only on contribution counts.
