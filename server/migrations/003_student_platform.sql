CREATE TABLE IF NOT EXISTS student_profiles (
 user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 student_number TEXT NOT NULL UNIQUE,
 programme_code TEXT NOT NULL,
 programme_name TEXT NOT NULL,
 year_of_study SMALLINT NOT NULL CHECK (year_of_study BETWEEN 1 AND 10),
 study_mode TEXT NOT NULL DEFAULT 'Day' CHECK (study_mode IN ('Day','Evening','Weekend','Distance','Online')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS course_units (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 code TEXT NOT NULL UNIQUE,
 title TEXT NOT NULL,
 credits SMALLINT NOT NULL CHECK (credits BETWEEN 1 AND 30),
 department TEXT NOT NULL,
 active BOOLEAN NOT NULL DEFAULT true,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS course_offerings (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 course_unit_id UUID NOT NULL REFERENCES course_units(id) ON DELETE RESTRICT,
 academic_year TEXT NOT NULL,
 semester TEXT NOT NULL,
 capacity INTEGER CHECK (capacity IS NULL OR capacity > 0),
 registration_open BOOLEAN NOT NULL DEFAULT false,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(course_unit_id,academic_year,semester)
);
CREATE TABLE IF NOT EXISTS student_enrolments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE CASCADE,
 offering_id UUID NOT NULL REFERENCES course_offerings(id) ON DELETE RESTRICT,
 status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','approved','rejected','withdrawn')),
 submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 reviewed_at TIMESTAMPTZ,
 reviewed_by UUID REFERENCES users(id),
 UNIQUE(student_user_id,offering_id)
);
CREATE TABLE IF NOT EXISTS student_results (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE CASCADE,
 course_unit_id UUID NOT NULL REFERENCES course_units(id) ON DELETE RESTRICT,
 academic_year TEXT NOT NULL,
 semester TEXT NOT NULL,
 assessment_name TEXT NOT NULL,
 mark NUMERIC(5,2) CHECK (mark BETWEEN 0 AND 100),
 grade TEXT,
 published BOOLEAN NOT NULL DEFAULT false,
 published_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(student_user_id,course_unit_id,academic_year,semester,assessment_name)
);
CREATE TABLE IF NOT EXISTS student_invoices (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE CASCADE,
 invoice_number TEXT NOT NULL UNIQUE,
 description TEXT NOT NULL,
 academic_year TEXT NOT NULL,
 semester TEXT NOT NULL,
 amount_ugx BIGINT NOT NULL CHECK (amount_ugx >= 0),
 due_date DATE,
 status TEXT NOT NULL DEFAULT 'issued' CHECK (status IN ('draft','issued','cancelled','paid')),
 issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS student_payments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 invoice_id UUID NOT NULL REFERENCES student_invoices(id) ON DELETE RESTRICT,
 amount_ugx BIGINT NOT NULL CHECK (amount_ugx > 0),
 channel TEXT NOT NULL,
 provider_reference TEXT UNIQUE,
 verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','verified','rejected')),
 verified_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS course_timetable (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 offering_id UUID NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
 day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
 starts_at TIME NOT NULL,
 ends_at TIME NOT NULL CHECK (ends_at > starts_at),
 venue TEXT NOT NULL,
 lecturer_name TEXT,
 CHECK (starts_at < ends_at)
);
CREATE INDEX IF NOT EXISTS student_enrolments_student_idx ON student_enrolments(student_user_id,status);
CREATE INDEX IF NOT EXISTS student_results_student_idx ON student_results(student_user_id,published);
CREATE INDEX IF NOT EXISTS student_invoices_student_idx ON student_invoices(student_user_id,issued_at DESC);
CREATE INDEX IF NOT EXISTS course_offerings_period_idx ON course_offerings(academic_year,semester,registration_open);
