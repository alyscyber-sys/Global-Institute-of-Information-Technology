-- Link each course offering to the exact programme-cycle year and semester.
ALTER TABLE course_offerings
 ADD COLUMN IF NOT EXISTS programme_year SMALLINT CHECK (programme_year IS NULL OR programme_year BETWEEN 1 AND 10);

UPDATE course_offerings co SET programme_year=pc.year_of_study
 FROM programme_curriculum pc
 WHERE co.programme_year IS NULL AND co.programme_code=pc.programme_code
   AND co.course_unit_id=pc.course_unit_id AND lower(co.semester)=lower(pc.semester_name);

DROP INDEX IF EXISTS course_offerings_programme_period_unique;
CREATE UNIQUE INDEX IF NOT EXISTS course_offerings_programme_cycle_period_unique
 ON course_offerings(course_unit_id,programme_code,programme_year,academic_year,semester);

CREATE INDEX IF NOT EXISTS course_offerings_cycle_lookup_idx
 ON course_offerings(programme_code,programme_year,academic_year,semester);
