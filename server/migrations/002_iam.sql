ALTER TABLE users
  ADD COLUMN IF NOT EXISTS account_type TEXT NOT NULL DEFAULT 'staff',
  ADD COLUMN IF NOT EXISTS institution_id TEXT,
  ADD COLUMN IF NOT EXISTS department TEXT,
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (verification_status IN ('pending','verified','rejected'));

CREATE UNIQUE INDEX IF NOT EXISTS users_institution_id_unique
  ON users(institution_id) WHERE institution_id IS NOT NULL;

INSERT INTO roles(code,name) VALUES
 ('academic_officer','Academic Affairs Officer'),
 ('system_administrator','System Administrator'),
 ('content_editor','Content Editor')
ON CONFLICT (code) DO NOTHING;

INSERT INTO permissions(code,description) VALUES
 ('users:verify','Verify institutional identities'),
 ('users:status','Activate or suspend institutional accounts')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code='administrator'
ON CONFLICT DO NOTHING;

-- Preserve existing account classifications while identifying the first bootstrap admin.
UPDATE users SET account_type='staff' WHERE account_type IS NULL OR account_type='';
UPDATE users u SET verification_status='verified'
FROM user_roles ur JOIN roles r ON r.id=ur.role_id
WHERE ur.user_id=u.id AND r.code='administrator';
