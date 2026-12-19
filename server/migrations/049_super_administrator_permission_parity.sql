-- Give the dedicated Super Administrator role the complete permission set
-- already assigned to GIIT's established administrator role.
INSERT INTO roles(code,name)
VALUES ('super_administrator','Super Administrator')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions(role_id,permission_id)
SELECT super_role.id, administrator_permissions.permission_id
FROM roles super_role
JOIN roles administrator_role ON administrator_role.code='administrator'
JOIN role_permissions administrator_permissions ON administrator_permissions.role_id=administrator_role.id
WHERE super_role.code='super_administrator'
ON CONFLICT DO NOTHING;

INSERT INTO audit_log(actor_user_id,action,target_type,target_id)
SELECT u.id,
       'security.super_administrator_permissions_synchronized',
       'role',
       'super_administrator'
FROM users u
JOIN user_roles ur ON ur.user_id=u.id
JOIN roles r ON r.id=ur.role_id
WHERE r.code='super_administrator'
  AND NOT EXISTS (
    SELECT 1 FROM audit_log a
    WHERE a.action='security.super_administrator_permissions_synchronized'
      AND a.target_type='role'
      AND a.target_id='super_administrator'
  )
ORDER BY u.created_at
LIMIT 1;
