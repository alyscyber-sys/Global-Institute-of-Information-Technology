-- Verified applicant contact and year-scoped institutional username reservation.
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMPTZ;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS institutional_username TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS admissions_institutional_username_uidx
  ON admissions_applications(institutional_username) WHERE institutional_username IS NOT NULL;
CREATE TABLE IF NOT EXISTS admissions_email_verification_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES admissions_applications(id) ON DELETE CASCADE,
  code_hash CHAR(64) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admissions_email_verification_recent_idx
  ON admissions_email_verification_codes(application_id, created_at DESC);
CREATE TABLE IF NOT EXISTS giit_student_registration_counters (
  admission_year CHAR(4) PRIMARY KEY,
  next_number INTEGER NOT NULL CHECK (next_number BETWEEN 1 AND 1000000),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
