-- GIIT proposed programme catalogue and requested duplicate Semester III/IV offerings.
-- All new programmes remain inactive until regulatory approval and curriculum validation.
INSERT INTO academic_programmes(code,name,award,department,duration_years,active) VALUES
('CERT-DIG','Certificate in Digital Literacy','Proposed Certificate','Computing & Information Technology',1,false),
('CERT-IT','Certificate in Information Technology','Proposed Certificate','Computing & Information Technology',1,false),
('CERT-WEB','Certificate in Web Design and Development','Proposed Certificate','Computing & Information Technology',1,false),
('CERT-CYB','Certificate in Cybersecurity Fundamentals','Proposed Certificate','Computing & Information Technology',1,false),
('CERT-BUS','Certificate in Business and Entrepreneurship','Proposed Certificate','Business & Management',1,false),
('CERT-DATA','Certificate in Data Analytics','Proposed Certificate','Applied Sciences & Research',1,false),
('DIP-IT','Diploma in Information Technology','Proposed Diploma','Computing & Information Technology',2,false),
('DIP-CS','Diploma in Computer Science','Proposed Diploma','Computing & Information Technology',2,false),
('DIP-SWE','Diploma in Software Engineering','Proposed Diploma','Computing & Information Technology',2,false),
('DIP-CYB','Diploma in Cybersecurity','Proposed Diploma','Computing & Information Technology',2,false),
('DIP-NET','Diploma in Network Engineering','Proposed Diploma','Engineering & Technology',2,false),
('DIP-DATA','Diploma in Data Science and Analytics','Proposed Diploma','Applied Sciences & Research',2,false),
('DIP-BUS','Diploma in Business Administration','Proposed Diploma','Business & Management',2,false),
('DIP-MULT','Diploma in Multimedia and Digital Production','Proposed Diploma','Digital Media & Innovation',2,false),
('MSC-CS','Master of Science in Computer Science','Proposed Masters','Computing & Information Technology',2,false),
('MSC-CYB','Master of Science in Cybersecurity','Proposed Masters','Computing & Information Technology',2,false),
('MSC-AI','Master of Science in Artificial Intelligence','Proposed Masters','Applied Sciences & Research',2,false),
('MSC-DS','Master of Science in Data Science','Proposed Masters','Applied Sciences & Research',2,false),
('MSC-SE','Master of Science in Software Engineering','Proposed Masters','Computing & Information Technology',2,false),
('MSC-IT','Master of Science in Information Technology','Proposed Masters','Computing & Information Technology',2,false),
('MBA-TECH','Master of Business Administration in Technology Management','Proposed Masters','Business & Management',2,false),
('MENG-CE','Master of Engineering in Computer Engineering','Proposed Masters','Engineering & Technology',2,false),
('PHD-CS','Doctor of Philosophy in Computer Science','Proposed PhD','Computing & Information Technology',3,false),
('PHD-IT','Doctor of Philosophy in Information Technology','Proposed PhD','Computing & Information Technology',3,false),
('PHD-AI','Doctor of Philosophy in Artificial Intelligence','Proposed PhD','Applied Sciences & Research',3,false),
('PHD-DS','Doctor of Philosophy in Data Science','Proposed PhD','Applied Sciences & Research',3,false),
('PHD-ENG','Doctor of Philosophy in Engineering and Technology','Proposed PhD','Engineering & Technology',3,false)
ON CONFLICT(code) DO NOTHING;

-- User explicitly requested the same BSC-CS course units duplicated as offerings
-- in Semester III and Semester IV. Keep registration closed; do not alter the curriculum
-- or represent these duplicates as a regulator-approved curriculum.
INSERT INTO course_offerings(course_unit_id,academic_year,semester,programme_code,programme_year,capacity,registration_open)
SELECT pc.course_unit_id,'2026/2027',sem.semester,'BSC-CS',pc.year_of_study,NULL,false
FROM programme_curriculum pc
CROSS JOIN (VALUES ('Semester III'),('Semester IV')) AS sem(semester)
WHERE pc.programme_code='BSC-CS'
ON CONFLICT(course_unit_id,programme_code,programme_year,academic_year,semester) DO NOTHING;
