-- Admissions must be contacted, verified, accepted and provisioned as separate audited stages.
-- Also allow applications for programmes that are listed for interest while accreditation is pending.
ALTER TABLE admissions_applications ALTER COLUMN programme_code DROP NOT NULL;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS contact_method TEXT;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS contact_outcome TEXT;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS contact_notes TEXT;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS contacted_at TIMESTAMPTZ;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS contacted_by UUID REFERENCES users(id);
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS contact_confirmed_at TIMESTAMPTZ;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS identity_verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS academic_documents_verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS qualifications_verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS programme_eligibility_verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS verification_notes TEXT;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES users(id);
DO $$ BEGIN
  ALTER TABLE admissions_applications ADD CONSTRAINT admissions_contact_method_check CHECK (contact_method IS NULL OR contact_method IN ('phone','email','whatsapp'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE admissions_applications ADD CONSTRAINT admissions_contact_outcome_check CHECK (contact_outcome IS NULL OR contact_outcome IN ('reached','no_answer','message_sent','callback_requested'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE admissions_applications ADD CONSTRAINT admissions_verification_status_check CHECK (verification_status IN ('pending','verified','failed'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS contact_method TEXT;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS contact_outcome TEXT;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS contact_notes TEXT;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS contacted_at TIMESTAMPTZ;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS contacted_by UUID REFERENCES users(id);
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS contact_confirmed_at TIMESTAMPTZ;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS identity_verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS employment_verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS qualifications_verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS teaching_allocation_verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS verification_notes TEXT;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;
ALTER TABLE lecturer_access_requests ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES users(id);
DO $$ BEGIN
  ALTER TABLE lecturer_access_requests ADD CONSTRAINT lecturer_contact_method_check CHECK (contact_method IS NULL OR contact_method IN ('phone','email','whatsapp'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE lecturer_access_requests ADD CONSTRAINT lecturer_contact_outcome_check CHECK (contact_outcome IS NULL OR contact_outcome IN ('reached','no_answer','message_sent','callback_requested'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE lecturer_access_requests ADD CONSTRAINT lecturer_verification_status_check CHECK (verification_status IN ('pending','verified','failed'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
