ALTER TABLE course_offerings ADD COLUMN IF NOT EXISTS programme_code TEXT;
CREATE INDEX IF NOT EXISTS course_offerings_programme_period_idx ON course_offerings(programme_code,academic_year,semester);
INSERT INTO permissions(code,description) VALUES
 ('academics:manage','Create and publish course offerings'),
 ('results:publish','Publish approved student academic results'),
 ('finance:manage','Manage student invoices and verified payments'),
 ('library:manage','Manage library catalogue and reservations'),
 ('support:manage','Manage student support requests'),
 ('admissions:manage','Review admissions and provision student identities'),
 ('hr:manage','Manage human resources records'),
 ('content:manage','Manage approved public university content')
ON CONFLICT (code) DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p ON
 (r.code='administrator')
 OR (r.code='academic_officer' AND p.code IN ('academics:manage','results:publish'))
 OR (r.code='lecturer' AND p.code='results:publish')
 OR (r.code='finance' AND p.code='finance:manage')
 OR (r.code='librarian' AND p.code='library:manage')
 OR (r.code='admissions' AND p.code='admissions:manage')
 OR (r.code='hr' AND p.code='hr:manage')
 OR (r.code='content_editor' AND p.code='content:manage')
ON CONFLICT DO NOTHING;
