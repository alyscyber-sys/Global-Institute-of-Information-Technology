-- Durable applicant supporting documents and administrator review records.
CREATE TABLE IF NOT EXISTS admissions_application_documents (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 application_id UUID NOT NULL REFERENCES admissions_applications(id) ON DELETE CASCADE,
 document_type TEXT NOT NULL CHECK (document_type IN ('national_id','academic_certificate','academic_transcript','passport_photo','other')),
 original_name TEXT NOT NULL,
 mime_type TEXT NOT NULL CHECK (mime_type IN ('application/pdf','image/jpeg','image/png')),
 file_size INTEGER NOT NULL CHECK (file_size > 0 AND file_size <= 10485760),
 sha256 TEXT NOT NULL,
 file_data BYTEA NOT NULL,
 review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending','verified','rejected','resubmission_required')),
 review_notes TEXT,
 reviewed_by UUID REFERENCES users(id),
 reviewed_at TIMESTAMPTZ,
 uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admissions_application_documents_application_idx ON admissions_application_documents(application_id,uploaded_at);
