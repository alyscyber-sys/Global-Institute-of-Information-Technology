-- GIIT Academic Registry: structured academic units, programme lifecycle and curriculum quality fields.
CREATE TABLE IF NOT EXISTS academic_units (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 parent_id UUID REFERENCES academic_units(id) ON DELETE RESTRICT,
 unit_type TEXT NOT NULL CHECK (unit_type IN ('college','school','department','institute','centre')),
 code TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL,
 description TEXT,
 lifecycle_status TEXT NOT NULL DEFAULT 'proposed' CHECK (lifecycle_status IN ('proposed','active','inactive')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO academic_units(unit_type,code,name,description,lifecycle_status) VALUES
 ('school','GIIT-CIT','Computing & Information Technology','Proposed academic school for computing, software, information systems, cybersecurity and data science.','proposed'),
 ('school','GIIT-ENG','Engineering & Technology','Proposed academic school for computer, electrical, telecommunications and network engineering.','proposed'),
 ('school','GIIT-BUS','Business & Management','Proposed academic school for business, accounting, finance, entrepreneurship and project management.','proposed'),
 ('school','GIIT-DMI','Digital Media & Innovation','Proposed academic school for multimedia, user experience, digital marketing and creative technology.','proposed'),
 ('school','GIIT-ASR','Applied Sciences & Research','Proposed academic school for artificial intelligence, applied mathematics, scientific computing and research.','proposed')
ON CONFLICT(code) DO NOTHING;

ALTER TABLE academic_programmes
 ADD COLUMN IF NOT EXISTS academic_unit_id UUID REFERENCES academic_units(id) ON DELETE RESTRICT,
 ADD COLUMN IF NOT EXISTS qualification_level TEXT
   CHECK (qualification_level IS NULL OR qualification_level IN ('certificate','diploma','higher_diploma','undergraduate','postgraduate_diploma','masters','doctorate')),
 ADD COLUMN IF NOT EXISTS entry_requirements TEXT,
 ADD COLUMN IF NOT EXISTS programme_summary TEXT,
 ADD COLUMN IF NOT EXISTS approval_status TEXT NOT NULL DEFAULT 'draft'
   CHECK (approval_status IN ('draft','internal_review','submitted','approved','rejected','suspended')),
 ADD COLUMN IF NOT EXISTS accreditation_status TEXT NOT NULL DEFAULT 'not_verified'
   CHECK (accreditation_status IN ('not_verified','submitted','accredited','expired','rejected')),
 ADD COLUMN IF NOT EXISTS accreditation_reference TEXT,
 ADD COLUMN IF NOT EXISTS accreditation_valid_from DATE,
 ADD COLUMN IF NOT EXISTS accreditation_valid_until DATE;

-- Existing programme records are deliberately unpublished until evidence and approval are recorded.
UPDATE academic_programmes SET active=false, approval_status='draft', accreditation_status='not_verified'
 WHERE approval_status IS NULL OR approval_status='draft';

ALTER TABLE course_units
 ADD COLUMN IF NOT EXISTS contact_hours SMALLINT CHECK (contact_hours IS NULL OR contact_hours BETWEEN 1 AND 500),
 ADD COLUMN IF NOT EXISTS learning_outcomes TEXT,
 ADD COLUMN IF NOT EXISTS assessment_methods TEXT,
 ADD COLUMN IF NOT EXISTS syllabus_outline TEXT;

INSERT INTO permissions(code,description) VALUES
 ('academics:approve','Approve academic programme publication after documentary accreditation evidence review')
ON CONFLICT(code) DO NOTHING;

INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code IN ('administrator','system_administrator') AND p.code='academics:approve'
ON CONFLICT DO NOTHING;

CREATE INDEX IF NOT EXISTS academic_programmes_publication_idx
 ON academic_programmes(active,approval_status,accreditation_status);
CREATE INDEX IF NOT EXISTS academic_units_parent_idx ON academic_units(parent_id,unit_type);
