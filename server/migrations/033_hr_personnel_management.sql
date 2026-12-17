-- GIIT HR personnel administration: employment, contracts, reviews, training and restricted documents.
CREATE TABLE IF NOT EXISTS hr_employment_profiles (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
 job_title TEXT NOT NULL,
 department TEXT NOT NULL,
 employment_type TEXT NOT NULL CHECK (employment_type IN ('permanent','fixed_term','part_time','contract','casual','intern')),
 employment_status TEXT NOT NULL DEFAULT 'active' CHECK (employment_status IN ('active','probation','on_leave','suspended','ended')),
 start_date DATE NOT NULL,
 end_date DATE,
 supervisor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 location TEXT,
 notes TEXT CHECK (notes IS NULL OR char_length(notes)<=2000),
 created_by UUID NOT NULL REFERENCES users(id),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK (end_date IS NULL OR end_date>=start_date)
);
CREATE INDEX IF NOT EXISTS hr_employment_department_idx ON hr_employment_profiles(department,employment_status);
CREATE TABLE IF NOT EXISTS hr_contracts (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 contract_reference TEXT NOT NULL UNIQUE,
 contract_type TEXT NOT NULL,
 start_date DATE NOT NULL,
 end_date DATE,
 status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','expired','terminated')),
 summary TEXT CHECK (summary IS NULL OR char_length(summary)<=2000),
 created_by UUID NOT NULL REFERENCES users(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK (end_date IS NULL OR end_date>=start_date)
);
CREATE INDEX IF NOT EXISTS hr_contracts_user_idx ON hr_contracts(user_id,start_date DESC);
CREATE TABLE IF NOT EXISTS hr_performance_reviews (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 reviewer_user_id UUID NOT NULL REFERENCES users(id),
 review_period TEXT NOT NULL,
 rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
 strengths TEXT NOT NULL CHECK (char_length(strengths) BETWEEN 5 AND 3000),
 development_goals TEXT NOT NULL CHECK (char_length(development_goals) BETWEEN 5 AND 3000),
 status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','shared','acknowledged')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS hr_reviews_user_idx ON hr_performance_reviews(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS hr_training_records (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 course_title TEXT NOT NULL,
 provider TEXT,
 completion_date DATE,
 expiry_date DATE,
 status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','in_progress','completed','expired')),
 evidence_reference TEXT,
 notes TEXT CHECK (notes IS NULL OR char_length(notes)<=1000),
 recorded_by UUID NOT NULL REFERENCES users(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS hr_training_user_idx ON hr_training_records(user_id,completion_date DESC);
CREATE TABLE IF NOT EXISTS hr_documents (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 title TEXT NOT NULL,
 category TEXT NOT NULL CHECK (category IN ('employment_contract','appointment_letter','qualification','performance','training','policy_acknowledgement','other')),
 original_name TEXT NOT NULL,
 storage_name TEXT NOT NULL UNIQUE,
 mime_type TEXT NOT NULL,
 file_size BIGINT NOT NULL CHECK (file_size BETWEEN 1 AND 10485760),
 access_level TEXT NOT NULL DEFAULT 'hr_only' CHECK (access_level IN ('hr_only','restricted')),
 uploaded_by UUID NOT NULL REFERENCES users(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS hr_documents_user_idx ON hr_documents(user_id,created_at DESC);
