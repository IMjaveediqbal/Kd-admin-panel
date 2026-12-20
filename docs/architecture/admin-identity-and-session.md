# Shared Identity, Roles, and Session Boundary

**Status:** Accepted target architecture. Production implementation remains gated on the canonical identity/session service and migration tests.

## 1. One KDA identity

KDA has one logical account per person across:

- KDA Android Contributor Platform
- KD Website
- KDA Admin Panel

A contributor promoted to Validator, Expert, Researcher, Moderator, Data Steward, Auditor, or Admin keeps the same canonical account ID, username/email, password, contribution history, and consent history. Promotion changes authorization metadata; it does not create another account or a second staff password.

The Admin Panel is a separate web application and deployment, not a separate identity domain. Its sign-in must authenticate the same existing account through the shared identity service. It must not maintain a parallel AdminAccount/AdminUser credential store.

## 2. Contributor levels and security roles are separate

- Contributor level is an achievement/progression value (Level 0, Level 1, Level 2, etc.).
- Security role is an explicit, audited authorization assignment.
- Contribution quality and activity may inform an administrator's promotion decision, but reaching a level never automatically grants a privileged role.
- A person can keep a high contributor level while holding the base CONTRIBUTOR role.
- Only the backend may update security roles. Contributor level changes must follow separate, documented progression rules.

## 3. Role model

- VISITOR — unauthenticated/public read-only state.
- CONTRIBUTOR — default role for public self-registration.
- VALIDATOR — peer validation and quality review.
- EXPERT — linguistic and cultural expert verification.
- RESEARCHER — approved research-ready data/API access.
- MODERATOR — community safety and reports.
- DATA_STEWARD — metadata and data governance.
- AUDITOR — read-only audit oversight.
- ADMIN — operational administration through this separate Admin Panel.
- SUPER_ADMIN — platform-wide security and administrator governance.

The backend may represent permissions as a policy set derived from the assigned role. The frontend must not infer authorization from contributor level or browser state.

## 4. Authentication and session flow

1. The user selects the Admin Panel entry point and is redirected to the shared KDA identity service (or an approved authorization-code flow).
2. The user authenticates with the same username/email and password already used for their KDA account.
3. The identity service validates the account and its current status.
4. The Admin Panel server completes a protected server-to-server code/session exchange.
5. The browser receives only an opaque, host-only, HttpOnly session cookie.
6. The Admin Panel BFF calls the canonical API server-to-server. Access tokens and session secrets never enter browser JavaScript.
7. The canonical backend checks the current role and permission on every protected operation.

A separate Admin Panel URL or login page is acceptable; separate credentials, a separate user identity, or an administrator-only password table are not.

## 5. Legacy identity migration

- Existing Firebase identities, KD Website user records, and legacy AdminUser records must be inventoried and reconciled.
- Never merge accounts by matching email alone.
- Preserve source IDs, provider issuer/subject, verification evidence, linking actor/time, and migration provenance.
- Link identities only after proof of control of both accounts or a controlled, audited operator process.
- Do not create new AdminUser credentials for contributors being promoted.
- Keep Firebase operational during staged migration until parity, reconciliation, authorization, and rollback gates pass.

## 6. Session security

- Use authorization-code exchange with state, nonce, issuer, audience, redirect URI, and one-time code validation.
- Use a server-side BFF session reference; never expose bearer tokens to browser code.
- Random opaque session identifier; persist only a cryptographic hash server-side.
- HttpOnly, Secure in production, SameSite=Lax (or stricter where compatible), Path=/, host-only cookie.
- Session rotation after authentication and privilege changes.
- Server-side expiry, revocation, and account-status checks.
- CSRF protection and exact origin validation for cookie-authenticated mutations.
- MFA is mandatory before production Admin Panel access; step-up MFA for high-risk actions.
- Rate-limit login and recovery; use generic authentication errors.
- Never store session tokens in localStorage, sessionStorage, URLs, analytics, or logs.

## 7. Authorization boundaries

- Only ADMIN and SUPER_ADMIN receive ACCESS_ADMIN_PANEL.
- Contributor roles never grant Admin Panel access.
- ADMIN may manage operational roles only within the final backend permission matrix.
- SUPER_ADMIN controls administrator appointment and security-sensitive platform settings.
- SUPER_ADMIN is bootstrap-controlled and cannot be assigned through public signup or ordinary role-management UI.
- Every protected API call independently checks actor, resource, action, account status, and current policy.
- Route guards and hidden controls are presentation only.

## 8. Required tests

- Contributor, Validator, Expert, Researcher, Moderator, Data Steward, and Auditor cannot enter Admin Panel.
- Admin and Super Admin can authenticate using their existing KDA account credentials.
- A contributor promoted to Admin retains the same canonical account ID and credentials.
- A role change takes effect promptly and invalidates stale authorization state.
- No automatic email-only account merge occurs.
- Expired, revoked, disabled, malformed, and MFA-incomplete sessions are denied.
- CSRF, replay, state/nonce mismatch, redirect manipulation, and session fixation are rejected.
- Admin cannot perform Super Admin-only actions.
- All role changes and sensitive actions create immutable audit events.

## 9. Production gate

Do not enable production Admin Panel access until shared identity/session integration, MFA, CSRF protections, server-side permission checks, audit events, session revocation, migration reconciliation, and automated security tests have passed review.
