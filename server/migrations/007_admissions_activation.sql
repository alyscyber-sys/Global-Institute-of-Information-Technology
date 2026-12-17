CREATE TABLE IF NOT EXISTS admissions_applications (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 application_number TEXT NOT NULL UNIQUE,
 full_name TEXT NOT NULL,
 email TEXT NOT NULL,
 phone TEXT NOT NULL,
 programme_code TEXT NOT NULL,
 entry_qualification TEXT NOT NULL,
 academic_year TEXT NOT NULL,
 applicant_statement TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','under_review','offer_made','rejected','withdrawn','converted')),
 reviewer_user_id UUID REFERENCES users(id),
 decision_notes TEXT,
 student_user_id UUID UNIQUE REFERENCES users(id),
 submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admissions_queue_idx ON admissions_applications(status,submitted_at DESC);
CREATE INDEX IF NOT EXISTS admissions_email_idx ON admissions_applications(email);
CREATE TABLE IF NOT EXISTS user_activation_tokens (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 token_hash TEXT NOT NULL UNIQUE,
 expires_at TIMESTAMPTZ NOT NULL,
 used_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activation_user_idx ON user_activation_tokens(user_id,expires_at DESC);
