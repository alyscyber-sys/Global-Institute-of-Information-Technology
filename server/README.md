# GIIT Identity API
Local username/password identity and secure session foundation. This is not institutional SSO; OIDC federation, MFA, recovery, admissions lifecycle and domain APIs remain future integrations.

## Setup
1. Copy .env.example to .env and set a strong DATABASE_URL password.
2. Start PostgreSQL 16+ and create the database/user in DATABASE_URL.
3. Run npm install, then npm run migrate.
4. Create the first admin: npm run create-admin -- <username> "<display name>" <email-or-empty> "<password-min-14-chars>".
5. Run npm run dev.

Use HTTPS, COOKIE_SECURE=true, managed PostgreSQL, backups, monitoring and institutional OIDC before production. Never commit .env.

## Endpoints
GET /health/live, GET /health/ready, GET /api/auth/session
POST /api/auth/login JSON { "username": "...", "password": "..." }
POST /api/auth/logout; GET /api/me; GET /api/admin/users (users:manage permission).

Argon2id password hashes; random session tokens stored as SHA-256 hashes; HttpOnly/SameSite cookies; server-side roles/permissions; rate-limited login and audit events.
