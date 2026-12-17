-- Complete editorial edit rights for editors; CMS role assignment remains restricted to system administrators.
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p ON p.code='news:edit_own'
WHERE r.code='news_editor' ON CONFLICT DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code IN ('administrator','system_administrator','super_administrator')
ON CONFLICT DO NOTHING;
