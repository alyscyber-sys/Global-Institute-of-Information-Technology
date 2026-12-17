CREATE TABLE IF NOT EXISTS lecturer_access_requests (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 full_name TEXT NOT NULL,
 email TEXT NOT NULL,
 phone TEXT NOT NULL,
 staff_number TEXT NOT NULL,
 department TEXT NOT NULL,
 qualifications TEXT NOT NULL DEFAULT '',
 requested_courses TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','under_review','approved','rejected','converted')),
 reviewer_user_id UUID REFERENCES users(id),
 decision_notes TEXT,
 provisioned_user_id UUID UNIQUE REFERENCES users(id),
 submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lecturer_access_queue_idx ON lecturer_access_requests(status,submitted_at DESC);
CREATE INDEX IF NOT EXISTS lecturer_access_email_idx ON lecturer_access_requests(email);
