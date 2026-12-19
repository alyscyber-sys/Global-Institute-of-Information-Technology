-- Preserve the monotonic institutional username sequence across the legacy allocator.
INSERT INTO giit_student_registration_counters(admission_year,next_number)
SELECT to_char(CURRENT_DATE,'YYYY'), COALESCE(MAX(number_value),0)+1
FROM (
 SELECT substring(student_number from 11)::integer AS number_value
 FROM student_profiles
 WHERE student_number ~ ('^GIIT/'||to_char(CURRENT_DATE,'YYYY')||'/[0-9]{6}$')
 UNION ALL
 SELECT substring(institutional_username from 11)::integer AS number_value
 FROM admissions_applications
 WHERE institutional_username ~ ('^GIIT/'||to_char(CURRENT_DATE,'YYYY')||'/[0-9]{6}$')
) issued
ON CONFLICT(admission_year) DO NOTHING;
