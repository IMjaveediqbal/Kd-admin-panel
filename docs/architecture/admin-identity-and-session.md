# Admin Identity, Roles, and Session Boundary

**Status:** Required design before connecting the separate Admin Panel to the Website foundation backend.

## 1. Separate identity domains

- Contributor accounts are represented by the contributor identity model.
- Administrator accounts use the separate AdminAccount/AdminSession model.
- Do not reuse contributor role claims to authorize administrative actions.
- Initial administrative roles are ADMIN and SUPER_ADMIN. The backend owns the permission matrix; frontend route guards are presentation only.
- Existing admin accounts should receive the least-privileged ADMIN role by default. A Super Admin must be provisioned through a controlled, audited operator procedure, not public registration or self-promotion.

## 2. Current foundation gap

The inspected Website foundation schema has AdminAccount and AdminSession but no AdminRole enum or role field on AdminAccount. getCurrentAdmin returns identity fields but not a role. Existing admin moderation and account-status handlers authenticate an admin but do not distinguish Admin from Super Admin. This does not yet meet the approved two-role policy.

Required remediation:
1. Add an AdminRole enum with ADMIN and SUPER_ADMIN.
2. Add AdminAccount.role with default ADMIN and a reviewed database migration.
3. Include role in the trusted server-side admin session context and current-admin response.
4. Add reusable server authorization helpers (requireAdmin, requireSuperAdmin, permission checks).
5. Keep routine moderation/support actions available to ADMIN where approved; restrict admin provisioning, role changes, security settings, and other platform-wide controls to SUPER_ADMIN.
6. Add negative tests proving an ADMIN cannot invoke SUPER_ADMIN operations.
7. Ensure all role changes require reason, re-authentication/MFA, and immutable audit records.

## 3. Separate application session transport

The current Website admin cookie is host-only. A separately deployed Admin Panel on another hostname will not automatically receive that cookie. Do not work around this by copying session tokens into localStorage or browser JavaScript.

Preferred deployment pattern: route the Admin Panel frontend and canonical API through one Admin Panel origin at the ingress layer. For example, the Admin Panel origin serves the UI and forwards /api/v1 requests to the canonical backend. The backend issues the HttpOnly Secure session cookie for that origin. The public KD Website remains independently hosted. This preserves a same-origin browser session while keeping the Admin Panel and Website separately deployable.

If the deployment instead uses separate UI and API subdomains, explicitly design cookie Domain/SameSite settings, strict CORS allowlists, CSRF/origin validation, and credentialed requests. Do not assume the existing host-only cookie will work across subdomains.

## 4. Session requirements

- Random opaque session token; store only a cryptographic hash server-side.
- HttpOnly, Secure in production, narrow Path, explicit SameSite policy, bounded expiry.
- Session revocation and administrator disablement checked server-side on every request.
- Session rotation after login and privilege elevation.
- MFA before production access; re-authentication for sensitive actions.
- CSRF/origin protections for cookie-authenticated mutations.
- Login throttling and generic authentication errors.
- Audit login, logout, failure, role change, disablement, and sensitive reads/actions.
- Never store session tokens in localStorage, sessionStorage, URLs, or logs.

## 5. Admin Panel integration sequence

1. Finalize deployment origin and reverse-proxy routing.
2. Complete AdminRole and authorization remediation in the canonical backend branch.
3. Add versioned session endpoints and contract tests; retain legacy routes as adapters during transition.
4. Implement server-side Admin Panel session checks and protected route groups.
5. Test cookie scope, CSRF, origin rejection, expiry, revocation, account disablement, and privilege escalation in staging.
6. Only then expose privileged UI actions.
