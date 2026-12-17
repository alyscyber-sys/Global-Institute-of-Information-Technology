# GIIT portal authentication and API integration contract

## Verified current state
This repository is a React/Vite frontend export. Inspection found no backend application, OIDC issuer configuration, API base URL, or API client. The local URL on port 5173 is the Vite frontend, not an authentication server. A frontend alone cannot provide real identity verification or live university records.

## Required security architecture
- GIIT-approved OpenID Connect identity provider using Authorization Code Flow with PKCE.
- A backend-for-frontend (BFF) owns state, nonce, PKCE verifier, callback validation, code exchange and session lifecycle.
- BFF sets Secure, HttpOnly, SameSite session cookies; tokens and client secrets never enter browser storage or Vite variables.
- Backend enforces roles, permissions, record ownership and every operation. Frontend visibility is not authorization.
- Applicant registration and admissions remain separate from student/staff identity. Only authorized admissions workflows may convert an applicant to a student.

## Frontend BFF contract
The frontend uses `VITE_API_BASE_URL` (default `/api`) and expects:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/auth/session` | Return authenticated status and minimal identity/roles/permissions. |
| GET | `/auth/login` | Create OIDC state/nonce/PKCE transaction and redirect to issuer. |
| GET | `/auth/callback` | Validate callback and exchange code server-side, create session, redirect to frontend. |
| POST | `/auth/logout` | Revoke session and complete provider logout where supported. |

Successful session example:

```json
{
  "authenticated": true,
  "user": {
    "id": "opaque-institutional-id",
    "displayName": "Institutional display name",
    "roles": ["student"],
    "permissions": ["profile:read"]
  }
}
```

Never return passwords, password hashes, OIDC tokens, refresh tokens or secrets.

## Required live service APIs
Implement authenticated, permission-checked endpoints for profile; programmes and course catalogue; registration; timetables; academic records; invoices and payment reconciliation; admissions and documents; staff/HR; library; announcements; notifications and support. Each API needs schemas, validation, pagination, ownership checks, audit logging and consistent error handling. Academic and financial writes require server-side validation and immutable audit trails.

## Separate applicant service
Applicants need a separate admissions portal for registration, verification, application submission, document upload, payment where applicable, status tracking and admissions decisions. The applicant portal URL must be officially supplied and verified before linking it.

## Go-live checklist
- [ ] Approved OIDC issuer, registered client and exact redirect/callback URIs.
- [ ] Server-side secrets management; no client secret in frontend.
- [ ] HTTPS, secure cookies, CSRF protection, session rotation and revocation.
- [ ] MFA, recovery, lockout and rate limiting configured.
- [ ] Role/permission and direct-API authorization tests pass.
- [ ] Applicant/student identity separation verified.
- [ ] All portal screens use live APIs; no fixture data in production paths.
- [ ] Audit logging, monitoring, backups, security and accessibility reviews complete.

## Current honest behaviour
The portal UI now calls the BFF session/login/logout contract. Until those endpoints and an approved identity provider exist, it reports sign-in unavailable. Even after identity is verified, workspace records remain withheld until the real portal APIs are connected. This prevents demonstration data being mistaken for official university records.
