# ADR 0002: Unified identity and progressive authorization

- **Status:** Accepted product direction; implementation and migration pending.
- **Decision date:** 2026-12-20
- **Scope:** KDA Android, KD Website, and KDA Admin Panel.

## Context

The platform currently has contributor and administrator authentication concepts in different application areas. That creates duplicate identities and contradicts the product requirement: a contributor must be promoted without creating another account or learning another password.

## Decision

KDA uses **one person identity and one credential account across all applications**. Public self-registration creates exactly one CONTRIBUTOR account. Privileged access is granted to that existing account by an authorized administrator.

The Admin Panel remains a completely separate website application and deployment. It is not an Admin screen or hidden route inside the Android app. The public website and Android app remain contributor-facing applications.

Target topology:

    Shared Identity / Session Authority
              one account, one credential
                           |
           +---------------+----------------+
           |               |                |
       KDA Android     KD Website      KDA Admin Panel
       contributor     contributor      admin-only UI
           |               |                |
           +---------------+----------------+
                           |
                  Canonical Backend API
                           |
                PostgreSQL + private storage

Each application may maintain its own secure, host-only session. Those sessions represent the same canonical person identity; they are not separate accounts or passwords. Cross-application sign-in should use a trusted authorization-code flow with PKCE and an identity-provider SSO session. Do not share cookies across domains, place bearer tokens in browser storage, or pass passwords between applications.

## Identity and account rules

1. Public registration never asks for a role. The server assigns CONTRIBUTOR and contributor level 0.
2. The user keeps the same account ID, username/email, and password after promotion.
3. An administrator promotes an existing contributor; promotion must never create a duplicate staff identity.
4. The same account can sign in to Android, the public website, and the Admin Panel. Only an authorized ADMIN or SUPER_ADMIN can enter the Admin Panel.
5. The Admin Panel must use the shared identity authority and canonical API. It must not maintain a second AdminAccount identity store as a separate person identity.
6. Initial SUPER_ADMIN bootstrap is a controlled out-of-band operation. Public registration and ordinary client flows cannot create or grant SUPER_ADMIN.
7. Do not automatically merge legacy contributor and admin records by email alone. Migration must use explicit verified identity linking and preserve audit provenance.

## Level versus role

Contributor progression and authorization are separate concepts.

- contributorLevel is a non-security progress indicator (starting at 0). It may reflect approved contribution count, quality, consistency, and other transparent criteria.
- role is a server-authorized capability assignment. A higher contributor level never grants validation, research, moderation, audit, or administration permissions automatically.
- The first release uses one primary authorization role per account plus a server-derived permission set. Multi-role assignments are deferred until a concrete requirement and migration plan justify them.

An account may therefore be Level 3 and still be a CONTRIBUTOR; another account may be Level 1 and be a VALIDATOR after an explicit promotion.

## Roles

- CONTRIBUTOR — default public account; owns and submits contributions.
- VALIDATOR — peer review and validation.
- EXPERT — linguistic and cultural verification.
- RESEARCHER — approved research-ready data and API access.
- MODERATOR — community reports and safety.
- DATA_STEWARD — metadata, quality, and governance.
- AUDITOR — read-only audit oversight.
- ADMIN — operational administration, contributor promotion, and permitted dataset governance.
- SUPER_ADMIN — root governance, administrator lifecycle, and system-wide security settings.
- VISITOR is an unauthenticated public state, not a registered account role.

## Promotion authority

- ADMIN may promote/demote existing contributors to operational roles: VALIDATOR, EXPERT, RESEARCHER, MODERATOR, DATA_STEWARD, and AUDITOR.
- SUPER_ADMIN may perform those promotions and appoint or revoke ADMIN accounts.
- ADMIN may not modify an ADMIN or SUPER_ADMIN account and may not grant SUPER_ADMIN.
- No client app can grant SUPER_ADMIN; bootstrap is the only initial path.
- Every role change requires a meaningful reason, target identity, actor identity, before/after role, timestamp, request ID, and immutable audit event.
- Users cannot promote themselves, approve their own contributions, or verify their own records.

## Permission model

The backend derives permissions from the trusted role on every request. The UI may hide unavailable routes and actions, but that is presentation only.

| Capability | Roles |
|---|---|
| Contribute | CONTRIBUTOR, VALIDATOR, EXPERT, RESEARCHER, MODERATOR, ADMIN, SUPER_ADMIN |
| Validate | VALIDATOR, EXPERT, ADMIN, SUPER_ADMIN |
| Expert verify | EXPERT, ADMIN, SUPER_ADMIN |
| Research/API access | RESEARCHER, ADMIN, SUPER_ADMIN |
| Moderate | MODERATOR, ADMIN, SUPER_ADMIN |
| Manage users and roles | ADMIN, SUPER_ADMIN (with the boundaries above) |
| Manage/release dataset | ADMIN, SUPER_ADMIN |
| View audit logs | AUDITOR, ADMIN, SUPER_ADMIN |

## Promotion visibility and session refresh

After promotion, the same account receives the new permissions. The application must refresh its server session/authorization state after login, token renewal, or an explicit permission refresh. Sensitive backend operations must use current server-side role state or short-lived, versioned claims; stale browser or Android UI state must never preserve revoked privileges.

The Admin Panel must never trust a role string submitted by the browser. Its server-side session adapter and canonical API must resolve the current identity and permissions from trusted backend state.

## Migration from existing separate admin identities

The existing Website AdminAccount / AdminSession model is a legacy boundary to reconcile, not a second permanent identity system.

Before removing or migrating it:
1. Inventory all foreign keys and audit references to AdminAccount.
2. Explicitly link each legitimate administrator to one existing canonical User or create a single canonical user through a controlled verified process.
3. Preserve original admin IDs, session revocation history, and audit actor attribution in migration metadata.
4. Require password reset or verified credential migration; never copy plaintext passwords.
5. Revoke legacy sessions after the unified identity flow is verified.
6. Test contributor-to-admin promotion, demotion, session refresh, revocation, MFA, and cross-application access in staging.
7. Keep rollback and reconciliation evidence. No destructive migration or production cutover is authorized by this ADR alone.

## Security requirements

- Deny by default; server-side authorization for every privileged operation.
- MFA required for ADMIN and SUPER_ADMIN before production.
- Step-up authentication for role changes, bulk exports, release, and security settings.
- Host-only HttpOnly, Secure, SameSite cookies; CSRF protection for cookie-authenticated mutations.
- Authorization-code flow with PKCE, strict issuer/audience/state/nonce/redirect URI validation.
- Rate-limited login and recovery; generic authentication errors; server-side session revocation.
- Append-only audit events. Never log passwords, access tokens, session secrets, or raw audio.
- Admin Panel communicates only with the canonical API; no direct database, Firebase, or object-storage access.

## Consequences

- Users have one account and do not lose their identity when promoted.
- Android and public website remain contributor experiences.
- Admin Panel remains separately deployable and restricted to authorized roles.
- Existing split admin authentication requires a staged, audited migration.
- The canonical backend remains the authority; Firebase is transitional until the approved migration gates pass.
