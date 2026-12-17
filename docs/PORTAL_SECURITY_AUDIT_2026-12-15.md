# GIIT Portal Security Review — 15 December 2026

## Scope of this first pass
Reviewed the current Vite/React portal entry and the Express/PostgreSQL API in `D:\Victoria`. This is an initial implementation review, not a production penetration test or security certification.

## Verified controls
- Student APIs require an authenticated session and the `student` role.
- Student profile, curriculum, dashboard, course registration, academic records, invoices and support-ticket queries are scoped to the authenticated user ID.
- Staff APIs use server-side permission checks such as `admissions:manage`, `academics:manage`, `results:publish`, `finance:manage`, `library:manage` and `support:manage`.
- Session cookies are HttpOnly and SameSite=Strict; production cookie configuration uses the Secure `__Host-` cookie name.
- Session tokens are random and stored as SHA-256 digests. Passwords are hashed with Argon2id.
- Login and public admissions intake have rate limits. Mutating requests are checked against the configured application origin.
- Student accounts are created through the approved admissions provisioning flow, not general staff IAM account creation.
- The first unauthenticated route sweep returned HTTP 401 for all 17 tested student, staff and administrator GET endpoints.

## Hardening applied in this pass
- Enabled Helmet's default security headers and Content Security Policy on the API.
- Added `Cache-Control: no-store` and `Pragma: no-cache` to API responses to prevent browser/shared-cache storage of portal responses.
- Backend TypeScript typecheck and build passed after the change.
- API readiness endpoint returned database-connected status.

## Not yet verified — do not mark production-ready
- Cross-role authorization using dedicated student, lecturer, admissions, finance, librarian, HR, content-editor and administrator test accounts.
- Object-level access attempts against another student's records and support tickets.
- MFA, institutional OIDC/SSO, account lockout, secure password recovery and session rotation.
- Production HTTPS, reverse-proxy trust configuration, secrets management, database backups/restore drills, monitoring and incident response.
- Automated authorization, CSRF, rate-limit and security regression tests.
- A full review of every portal screen and every write endpoint.

## Required next security gates
1. Build a role-to-route permission matrix from the live role and permission tables.
2. Create controlled test identities for each role in a non-production environment.
3. Test allowed and denied access for every portal and direct API endpoint; verify one student cannot read or change another student's records.
4. Add automated regression tests for the matrix and record ownership.
5. Close remaining identity, MFA, recovery, deployment and operational controls before any production launch.

## Change discipline
Keep the public website, student portal, staff workspaces and administrator workspace separate by authorization. UI hiding is never a security control; every sensitive operation must remain protected by server-side authorization and record-ownership checks.
