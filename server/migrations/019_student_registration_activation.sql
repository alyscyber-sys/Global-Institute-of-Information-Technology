-- Student identities are created automatically on admissions approval.
-- A programme can remain pending Registry verification without blocking identity activation.
ALTER TABLE student_profiles ALTER COLUMN programme_code DROP NOT NULL;
