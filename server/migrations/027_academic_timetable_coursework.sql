-- GIIT academic timetable, substitution, coursework and class communication.
ALTER TABLE course_timetable
 ADD COLUMN IF NOT EXISTS lecturer_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 ADD COLUMN IF NOT EXISTS session_type TEXT NOT NULL DEFAULT 'lecture' CHECK(session_type IN ('lecture','tutorial','laboratory','seminar','online','assessment')),
 ADD COLUMN IF NOT EXISTS delivery_mode TEXT NOT NULL DEFAULT 'physical' CHECK(delivery_mode IN ('physical','online','hybrid')),
 ADD COLUMN IF NOT EXISTS meeting_url TEXT,
 ADD COLUMN IF NOT EXISTS class_group TEXT NOT NULL DEFAULT 'All registered students',
 ADD COLUMN IF NOT EXISTS published BOOLEAN NOT NULL DEFAULT true,
 ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
 ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
CREATE INDEX IF NOT EXISTS course_timetable_published_idx ON course_timetable(offering_id,published,day_of_week,starts_at);
CREATE TABLE IF NOT EXISTS timetable_substitutions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 timetable_id UUID NOT NULL REFERENCES course_timetable(id) ON DELETE CASCADE,
 substitute_lecturer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 effective_date DATE NOT NULL,
 reason TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'approved' CHECK(status IN ('pending','approved','cancelled')),
 created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS course_assignments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 offering_id UUID NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
 lecturer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(char_length(title) BETWEEN 3 AND 180),
 instructions TEXT NOT NULL,
 due_at TIMESTAMPTZ NOT NULL,
 max_marks NUMERIC(7,2) NOT NULL DEFAULT 100 CHECK(max_marks>0),
 attachment_url TEXT,
 published BOOLEAN NOT NULL DEFAULT false,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS course_assignments_offering_idx ON course_assignments(offering_id,published,due_at);
CREATE TABLE IF NOT EXISTS course_assignment_submissions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 assignment_id UUID NOT NULL REFERENCES course_assignments(id) ON DELETE CASCADE,
 student_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 submission_url TEXT NOT NULL CHECK(submission_url ~ '^https://'),
 comments TEXT,
 submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 mark NUMERIC(7,2),
 feedback TEXT,
 graded_by UUID REFERENCES users(id) ON DELETE SET NULL,
 graded_at TIMESTAMPTZ,
 status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','late','graded','returned')),
 UNIQUE(assignment_id,student_user_id)
);
CREATE TABLE IF NOT EXISTS course_announcements (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 offering_id UUID NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
 lecturer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 title TEXT NOT NULL CHECK(char_length(title) BETWEEN 3 AND 180),
 message TEXT NOT NULL CHECK(char_length(message) BETWEEN 3 AND 5000),
 published BOOLEAN NOT NULL DEFAULT true,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS course_announcements_offering_idx ON course_announcements(offering_id,published,created_at DESC);
