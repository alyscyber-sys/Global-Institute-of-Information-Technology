-- GIIT digital library resources: moderated, course-linked, private file storage.
CREATE TABLE IF NOT EXISTS library_digital_resources (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 course_unit_id UUID NOT NULL REFERENCES course_units(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(length(title) BETWEEN 3 AND 240),
 description TEXT NOT NULL DEFAULT '',
 resource_type TEXT NOT NULL CHECK(resource_type IN ('lecture_notes','slides','reading','past_paper','assignment_guide','research','reference','other')),
 academic_year TEXT,
 semester TEXT CHECK(semester IS NULL OR semester IN ('Semester 1','Semester 2','Semester 3','Semester 4')),
 original_filename TEXT NOT NULL,
 storage_key TEXT NOT NULL UNIQUE,
 mime_type TEXT NOT NULL,
 file_size_bytes BIGINT NOT NULL CHECK(file_size_bytes BETWEEN 1 AND 52428800),
 status TEXT NOT NULL DEFAULT 'pending_review' CHECK(status IN ('pending_review','published','rejected','archived')),
 access_scope TEXT NOT NULL DEFAULT 'enrolled_students' CHECK(access_scope IN ('enrolled_students','all_students')),
 uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
 reviewed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS library_digital_resources_course_idx ON library_digital_resources(course_unit_id,status,semester,created_at DESC);
CREATE INDEX IF NOT EXISTS library_digital_resources_status_idx ON library_digital_resources(status,created_at DESC);
