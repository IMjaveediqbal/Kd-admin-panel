# Canonical account directory and role management

## Request path

The browser calls same-origin Next.js BFF routes only:

- `GET /api/admin/accounts` reads the canonical account directory.
- `PATCH /api/admin/accounts/{accountId}/role` requests a role change.

The BFF reads the encrypted HttpOnly canonical session cookie on the server and forwards the opaque bearer token to the canonical backend. It never exposes the bearer token to browser JavaScript.

## Backend authority

The canonical backend remains the only authorization authority:

- Both directory and role-change endpoints require `MANAGE_USERS` and recent MFA.
- Role changes require an audit reason.
- Admin cannot appoint another Admin or a Super Admin.
- Super Admin can appoint Admin, but routine promotion cannot create or replace a Super Admin.
- Self-role changes and changes to a Super Admin target are denied.
- The backend rechecks target status and revokes target sessions after a successful change.
- Every successful role change is recorded in the append-only audit trail.

The page hides actions outside the current actor's role boundary for usability. These client-side controls are not security controls; the backend repeats every check.

## UI behavior

The directory supports search by email, username, or display name and shows current role, contributor level, account status, and MFA enrollment state. The promotion form requires a reason and displays the backend result. Contributor level is informational and is not modified by security-role changes.

## Rollout dependency

This UI depends on the canonical backend account-directory and role-management endpoints introduced in the backend PR. Do not enable this module in production until that backend change is merged, deployed, and its MFA/session policy is verified. The existing Admin Panel authentication and session BFF remain unchanged.
