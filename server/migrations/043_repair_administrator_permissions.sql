-- Restore the established GIIT administrator permission model after role/permission changes.
-- These two roles are the only roles granted the full administrative permission set.
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id
FROM roles r CROSS JOIN permissions p
WHERE r.code IN ('administrator','system_administrator')
ON CONFLICT DO NOTHING;
