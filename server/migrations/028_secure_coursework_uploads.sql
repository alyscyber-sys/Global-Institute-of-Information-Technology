-- GIIT secure coursework file submissions.
ALTER TABLE course_assignment_submissions
 ALTER COLUMN submission_url DROP NOT NULL,
 ADD COLUMN IF NOT EXISTS storage_key TEXT,
 ADD COLUMN IF NOT EXISTS original_name TEXT,
 ADD COLUMN IF NOT EXISTS mime_type TEXT,
 ADD COLUMN IF NOT EXISTS file_size BIGINT,
 ADD CONSTRAINT course_assignment_submission_source_check
 CHECK ((submission_url IS NOT NULL AND storage_key IS NULL) OR (submission_url IS NULL AND storage_key IS NOT NULL));
