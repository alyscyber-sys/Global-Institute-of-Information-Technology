-- GIIT Alumni Portal foundation. Apply only through the approved migration process.
CREATE TABLE IF NOT EXISTS alumni_registration_requests (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 reference_code TEXT NOT NULL UNIQUE,
 full_name TEXT NOT NULL CHECK (length(full_name) BETWEEN 2 AND 120),
 email TEXT NOT NULL,
 student_number_hash TEXT NOT NULL,
 programme_name TEXT NOT NULL,
 graduation_year INTEGER NOT NULL CHECK (graduation_year BETWEEN 2000 AND 2100),
 pathway TEXT NOT NULL CHECK (pathway IN ('graduated','upcoming')),
 privacy_consent_at TIMESTAMPTZ NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending_verification'
   CHECK (status IN ('pending_verification','verified','awaiting_consent','pending_approval','approved','rejected','withdrawn')),
 linked_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
 review_note TEXT,
 reviewed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS alumni_requests_status_created_idx ON alumni_registration_requests(status,created_at DESC);
CREATE INDEX IF NOT EXISTS alumni_requests_student_hash_idx ON alumni_registration_requests(student_number_hash);
CREATE TABLE IF NOT EXISTS alumni_profiles (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
 registration_request_id UUID UNIQUE REFERENCES alumni_registration_requests(id) ON DELETE SET NULL,
 programme_name TEXT NOT NULL,
 qualification TEXT NOT NULL DEFAULT '',
 graduation_year INTEGER NOT NULL CHECK (graduation_year BETWEEN 2000 AND 2100),
 biography TEXT NOT NULL DEFAULT '' CHECK (length(biography) <= 2000),
 achievements TEXT[] NOT NULL DEFAULT '{}',
 skills TEXT[] NOT NULL DEFAULT '{}',
 career_interests TEXT[] NOT NULL DEFAULT '{}',
 photo_url TEXT,
 professional_links JSONB NOT NULL DEFAULT '[]'::jsonb,
 registry_verified BOOLEAN NOT NULL DEFAULT false,
 publication_consent_at TIMESTAMPTZ,
 publication_approved BOOLEAN NOT NULL DEFAULT false,
 published_at TIMESTAMPTZ,
 directory_opt_in BOOLEAN NOT NULL DEFAULT false,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK (jsonb_typeof(professional_links)='array')
);
CREATE INDEX IF NOT EXISTS alumni_profiles_public_idx ON alumni_profiles(graduation_year,programme_name) WHERE registry_verified=true AND publication_consent_at IS NOT NULL AND publication_approved=true;
CREATE TABLE IF NOT EXISTS alumni_success_stories (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 5 AND 180),
 story TEXT NOT NULL CHECK(length(story) BETWEEN 30 AND 5000),
 status TEXT NOT NULL DEFAULT 'pending_review' CHECK(status IN ('pending_review','published','rejected')),
 reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
 reviewed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO roles(code,name) VALUES ('alumni','GIIT Alumni') ON CONFLICT(code) DO NOTHING;
INSERT INTO permissions(code,description) VALUES
 ('alumni:self','Manage own GIIT alumni profile and activities'),
 ('alumni:manage','Verify alumni records and moderate alumni publication')
ON CONFLICT(code) DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p ON
 (r.code='alumni' AND p.code='alumni:self')
 OR (r.code IN ('administrator','system_administrator','academic_officer','admissions') AND p.code='alumni:manage')
ON CONFLICT DO NOTHING;
