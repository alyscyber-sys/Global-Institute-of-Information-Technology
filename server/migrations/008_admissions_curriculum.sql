-- GIIT admissions registration numbers and approved programme curriculum.
CREATE SEQUENCE IF NOT EXISTS giit_student_registration_seq START WITH 1 INCREMENT BY 1;

DO $$
DECLARE last_number BIGINT;
BEGIN
  SELECT COALESCE(MAX(split_part(student_number, '/', 3)::BIGINT), 0)
    INTO last_number
    FROM student_profiles
   WHERE student_number ~ '^GIIT/[0-9]{4}/[0-9]+$';
  PERFORM setval('giit_student_registration_seq', GREATEST(last_number + 1, 1), false);
END $$;

CREATE TABLE IF NOT EXISTS academic_programmes (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  award TEXT NOT NULL,
  department TEXT NOT NULL,
  duration_years SMALLINT NOT NULL CHECK (duration_years BETWEEN 1 AND 10),
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS programme_curriculum (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  programme_code TEXT NOT NULL REFERENCES academic_programmes(code) ON UPDATE CASCADE ON DELETE RESTRICT,
  course_unit_id UUID NOT NULL REFERENCES course_units(id) ON DELETE RESTRICT,
  year_of_study SMALLINT NOT NULL CHECK (year_of_study BETWEEN 1 AND 10),
  semester_order SMALLINT NOT NULL CHECK (semester_order BETWEEN 1 AND 4),
  semester_name TEXT NOT NULL,
  is_core BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (programme_code, course_unit_id),
  UNIQUE (programme_code, year_of_study, semester_order, course_unit_id)
);

CREATE INDEX IF NOT EXISTS programme_curriculum_order_idx
  ON programme_curriculum(programme_code, year_of_study, semester_order);

ALTER TABLE student_profiles
  ADD COLUMN IF NOT EXISTS admissions_application_id UUID UNIQUE REFERENCES admissions_applications(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS admission_academic_year TEXT;

CREATE TABLE IF NOT EXISTS programme_course_prerequisites (
  curriculum_id UUID NOT NULL REFERENCES programme_curriculum(id) ON DELETE CASCADE,
  prerequisite_course_unit_id UUID NOT NULL REFERENCES course_units(id) ON DELETE RESTRICT,
  PRIMARY KEY (curriculum_id, prerequisite_course_unit_id)
);

-- A course unit may be offered to more than one programme in the same period.
ALTER TABLE course_offerings
  DROP CONSTRAINT IF EXISTS course_offerings_course_unit_id_academic_year_semester_key;
CREATE UNIQUE INDEX IF NOT EXISTS course_offerings_programme_period_unique
  ON course_offerings(course_unit_id, programme_code, academic_year, semester);
