-- Backfill existing offerings to the matching programme-cycle year after migration 029.
UPDATE course_offerings co SET programme_year=pc.year_of_study
 FROM programme_curriculum pc
 WHERE co.programme_year IS NULL AND co.programme_code=pc.programme_code
   AND co.course_unit_id=pc.course_unit_id AND lower(co.semester)=lower(pc.semester_name);
