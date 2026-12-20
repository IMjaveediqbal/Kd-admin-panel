# Identity, contributor levels, and role-based access

## Product rule

**One person = one account = one credential identity across KDA Android, KD Website, and KDA Admin Panel.**

There is one public registration and one common sign-in experience. Public registration always creates a CONTRIBUTOR account at contributorLevel = 0. Users never choose a staff role during registration or login.

The Admin Panel is a separate website and deployment. It is not embedded in the Android app. Android and the public website provide contributor workflows; the Admin Panel provides privileged administration.

## Shared identity, separate application sessions

The applications authenticate the same canonical account through one trusted identity authority. Each application may issue its own host-only, HttpOnly, Secure browser session. Separate sessions are a security boundary, not separate user accounts or passwords.

For cross-host SSO, use authorization-code + PKCE through a trusted identity provider. Do not broaden cookie domains, share raw session cookies, pass passwords between applications, or expose bearer tokens to browser JavaScript/local storage.

The Admin Panel must use its server-side session adapter and the canonical API. It must not connect directly to PostgreSQL, Firebase, or object storage. Firebase remains transitional while the PostgreSQL-backed canonical backend is brought online through staged migration gates.

## Contributor levels are not authorization roles

- contributorLevel: progress/achievement only; starts at 0.
- role: trusted authorization assignment controlled by the backend.
- A higher level never automatically grants sensitive permissions.
- Initial implementation uses one primary role per account. Permission sets are derived server-side from that role.

A contributor can progress through levels without becoming a validator. A contributor becomes a validator, expert, researcher, or another privileged role only after an authorized promotion.

## Role lifecycle

    Public registration
           |
           v
    CONTRIBUTOR (Level 0)
           |
           | admin promotion of this same account
           v
    VALIDATOR / EXPERT / RESEARCHER / MODERATOR /
    DATA_STEWARD / AUDITOR
           |
           | Super Admin controlled appointment
           v
    ADMIN
           |
           | bootstrap-only root governance
           v
    SUPER_ADMIN

The progression diagram describes authorization appointments, not automatic level upgrades. A user keeps the same account ID, username/email, and password at every stage.

## Roles and capabilities

| Role | Main capability |
|---|---|
| CONTRIBUTOR | Submit and manage own contributions |
| VALIDATOR | Peer validation and quality review |
| EXPERT | Linguistic/cultural verification |
| RESEARCHER | Approved research-ready dataset and API access |
| MODERATOR | Community safety and report resolution |
| DATA_STEWARD | Metadata and data governance |
| AUDITOR | Read-only audit oversight |
| ADMIN | Operational administration and permitted dataset governance |
| SUPER_ADMIN | Admin lifecycle and system-wide security governance |

VISITOR is the unauthenticated public state, not a registered account role.

## Authority rules

- Public self-registration can assign only CONTRIBUTOR.
- ADMIN can promote/demote existing contributors to VALIDATOR, EXPERT, RESEARCHER, MODERATOR, DATA_STEWARD, and AUDITOR.
- SUPER_ADMIN can do those actions and appoint/revoke ADMIN accounts.
- ADMIN cannot modify ADMIN/SUPER_ADMIN accounts or grant SUPER_ADMIN.
- SUPER_ADMIN cannot be granted through a client application; use controlled bootstrap.
- Promotions require a meaningful reason and append-only audit event.
- No self-promotion, self-validation, or self-expert-verification.

## Permission matrix

| Permission | Allowed roles |
|---|---|
| CONTRIBUTE | CONTRIBUTOR, VALIDATOR, EXPERT, RESEARCHER, MODERATOR, ADMIN, SUPER_ADMIN |
| VALIDATE | VALIDATOR, EXPERT, ADMIN, SUPER_ADMIN |
| EXPERT_VERIFY | EXPERT, ADMIN, SUPER_ADMIN |
| RESEARCH_ACCESS / API key | RESEARCHER, ADMIN, SUPER_ADMIN |
| MODERATE | MODERATOR, ADMIN, SUPER_ADMIN |
| MANAGE_USERS | ADMIN, SUPER_ADMIN |
| MANAGE_DATASET / RELEASE_DATASET | ADMIN, SUPER_ADMIN |
| VIEW_AUDIT_LOGS | AUDITOR, ADMIN, SUPER_ADMIN |

## Session and authorization refresh

Promotion does not require a new login identity or password. On next login, session renewal, or permission refresh, the app retrieves current trusted authorization state. The backend checks current role and permissions for every sensitive request. Demotion/revocation must take effect server-side even if a client still displays stale UI.

## Migration constraints

The existing Website AdminAccount/AdminSession models are legacy separate-identity structures. Do not delete or merge them by matching email alone. First inventory references, verify the person, explicitly link the identity, preserve audit attribution, test session revocation and MFA, and run a reversible migration in staging. Production cutover requires separate approval.
