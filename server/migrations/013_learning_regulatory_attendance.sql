-- GIIT dual-pathway regulation, national catalogue, learning resources and teaching operations.
CREATE TABLE IF NOT EXISTS regulatory_programme_records (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 source_register TEXT NOT NULL CHECK(source_register IN ('NCHE','TVET_COUNCIL','UVTAB','PROFESSIONAL_BODY')),
 external_reference TEXT,
 institution_name TEXT NOT NULL,
 programme_name TEXT NOT NULL,
 qualification_level TEXT,
 awarding_body TEXT,
 regulator_status TEXT NOT NULL DEFAULT 'unverified' CHECK(regulator_status IN ('unverified','active_verified','under_review','expired','suspended','withdrawn')),
 programme_url TEXT,
 evidence_url TEXT,
 source_checked_at TIMESTAMPTZ,
 verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
 verified_at TIMESTAMPTZ,
 notes TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(source_register,external_reference,institution_name,programme_name)
);
CREATE INDEX IF NOT EXISTS regulatory_programmes_search_idx ON regulatory_programme_records(source_register,regulator_status,programme_name);
ALTER TABLE academic_programmes
 ADD COLUMN IF NOT EXISTS delivery_pathway TEXT NOT NULL DEFAULT 'higher_education' CHECK(delivery_pathway IN ('higher_education','tvet','dual')),
 ADD COLUMN IF NOT EXISTS primary_regulator TEXT NOT NULL DEFAULT 'NCHE' CHECK(primary_regulator IN ('NCHE','TVET_COUNCIL')),
 ADD COLUMN IF NOT EXISTS assessment_authority TEXT NOT NULL DEFAULT 'INSTITUTION' CHECK(assessment_authority IN ('UVTAB','UHPAB','INSTITUTION','PROFESSIONAL_BODY')),
 ADD COLUMN IF NOT EXISTS regulator_provider_reference TEXT,
 ADD COLUMN IF NOT EXISTS assessment_centre_reference TEXT,
 ADD COLUMN IF NOT EXISTS external_regulatory_record_id UUID REFERENCES regulatory_programme_records(id) ON DELETE SET NULL;
CREATE TABLE IF NOT EXISTS programme_regulatory_evidence (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 programme_code TEXT NOT NULL REFERENCES academic_programmes(code) ON DELETE CASCADE,
 regulator TEXT NOT NULL CHECK(regulator IN ('NCHE','TVET_COUNCIL','UVTAB','UHPAB','PROFESSIONAL_BODY')),
 evidence_type TEXT NOT NULL CHECK(evidence_type IN ('institution_license','programme_accreditation','provider_programme_accreditation','assessment_centre_accreditation','assessment_authority','professional_approval','other')),
 reference_number TEXT NOT NULL,
 issuing_body TEXT NOT NULL,
 valid_from DATE,
 valid_until DATE,
 evidence_url TEXT,
 verified BOOLEAN NOT NULL DEFAULT false,
 verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
 verified_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(valid_until IS NULL OR valid_from IS NULL OR valid_until>=valid_from)
);
CREATE TABLE IF NOT EXISTS lecturer_course_allocations (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 lecturer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 offering_id UUID NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
 allocation_role TEXT NOT NULL DEFAULT 'lecturer' CHECK(allocation_role IN ('lecturer','co_lecturer','tutor')),
 allocated_by UUID REFERENCES users(id) ON DELETE SET NULL,
 active BOOLEAN NOT NULL DEFAULT true,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(lecturer_user_id,offering_id)
);
CREATE INDEX IF NOT EXISTS lecturer_allocations_user_idx ON lecturer_course_allocations(lecturer_user_id,active);
CREATE TABLE IF NOT EXISTS course_materials (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 offering_id UUID NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
 uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(char_length(title) BETWEEN 3 AND 180),
 description TEXT,
 material_type TEXT NOT NULL CHECK(material_type IN ('lecture_note','slides','reading','assignment','revision','past_paper','announcement','other')),
 resource_url TEXT NOT NULL CHECK(resource_url ~ '^https://'),
 copyright_status TEXT NOT NULL DEFAULT 'lecturer_created' CHECK(copyright_status IN ('lecturer_created','open_licensed','institution_owned','permission_granted','public_domain','restricted_unpublished')),
 license_note TEXT,
 published BOOLEAN NOT NULL DEFAULT false,
 published_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS course_materials_offering_idx ON course_materials(offering_id,published,created_at DESC);
CREATE TABLE IF NOT EXISTS academic_library_resources (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 title TEXT NOT NULL,
 description TEXT,
 resource_type TEXT NOT NULL CHECK(resource_type IN ('programme','curriculum','training_package','lecture_note','past_paper','assessment_guide','textbook','other')),
 qualification_pathway TEXT NOT NULL CHECK(qualification_pathway IN ('higher_education','tvet','both')),
 course_code TEXT,
 academic_year TEXT,
 semester TEXT,
 awarding_body TEXT,
 source_register TEXT CHECK(source_register IS NULL OR source_register IN ('NCHE','TVET_COUNCIL','UVTAB','UNEB','PROFESSIONAL_BODY','GIIT')),
 source_reference TEXT,
 source_url TEXT NOT NULL CHECK(source_url ~ '^https://'),
 copyright_status TEXT NOT NULL DEFAULT 'permission_required' CHECK(copyright_status IN ('open_licensed','public_domain','permission_granted','permission_required','institution_owned','restricted')),
 license_note TEXT,
 verified BOOLEAN NOT NULL DEFAULT false,
 verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
 verified_at TIMESTAMPTZ,
 published BOOLEAN NOT NULL DEFAULT false,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS academic_library_search_idx ON academic_library_resources(qualification_pathway,resource_type,published,verified);
CREATE TABLE IF NOT EXISTS attendance_sessions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 offering_id UUID NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
 lecturer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 token_hash TEXT NOT NULL UNIQUE,
 session_label TEXT NOT NULL DEFAULT 'Class attendance',
 starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 expires_at TIMESTAMPTZ NOT NULL,
 closed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(expires_at>starts_at)
);
CREATE INDEX IF NOT EXISTS attendance_sessions_offering_idx ON attendance_sessions(offering_id,starts_at DESC);
CREATE TABLE IF NOT EXISTS attendance_records (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 session_id UUID NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
 student_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 student_number TEXT NOT NULL,
 attendance_status TEXT NOT NULL DEFAULT 'present' CHECK(attendance_status IN ('present','late','excused','absent')),
 verification_method TEXT NOT NULL DEFAULT 'student_qr_portal' CHECK(verification_method IN ('student_qr_portal','lecturer_correction')),
 verified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 corrected_by UUID REFERENCES users(id) ON DELETE SET NULL,
 correction_reason TEXT,
 UNIQUE(session_id,student_user_id)
);
CREATE INDEX IF NOT EXISTS attendance_records_student_idx ON attendance_records(student_user_id,verified_at DESC);
INSERT INTO permissions(code,description) VALUES
 ('teaching:manage','Access allocated teaching courses and publish course learning materials'),
 ('attendance:manage','Create attendance sessions and review attendance for allocated courses'),
 ('learning:manage','Manage the institution-wide learning resource library')
ON CONFLICT(code) DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p ON
 (r.code='lecturer' AND p.code IN ('teaching:manage','attendance:manage'))
 OR (r.code IN ('administrator','system_administrator','academic_officer') AND p.code IN ('teaching:manage','attendance:manage','learning:manage'))
ON CONFLICT DO NOTHING;
