-- Permanent GIIT campus QR attendance with configurable campus geofences and human review.
CREATE TABLE IF NOT EXISTS campus_attendance_sites (
 campus_code TEXT PRIMARY KEY,
 campus_name TEXT NOT NULL,
 latitude DOUBLE PRECISION NOT NULL,
 longitude DOUBLE PRECISION NOT NULL,
 radius_metres INTEGER NOT NULL DEFAULT 150 CHECK(radius_metres BETWEEN 25 AND 1000),
 active BOOLEAN NOT NULL DEFAULT true,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(latitude BETWEEN -90 AND 90),
 CHECK(longitude BETWEEN -180 AND 180)
);
INSERT INTO campus_attendance_sites(campus_code,campus_name,latitude,longitude,radius_metres)
VALUES('kampala','GIIT Kampala Campus – Haruna Towers, Wandegeya',0.33986,32.57151,150)
ON CONFLICT(campus_code) DO NOTHING;
CREATE TABLE IF NOT EXISTS campus_attendance_checkins (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 campus_code TEXT NOT NULL REFERENCES campus_attendance_sites(campus_code) ON DELETE RESTRICT,
 student_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 student_number TEXT NOT NULL,
 latitude DOUBLE PRECISION NOT NULL,
 longitude DOUBLE PRECISION NOT NULL,
 accuracy_metres DOUBLE PRECISION NOT NULL,
 distance_metres DOUBLE PRECISION NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 checked_in_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
 reviewed_at TIMESTAMPTZ,
 review_note TEXT,
 attendance_date DATE NOT NULL DEFAULT CURRENT_DATE,
 UNIQUE(campus_code,student_user_id,attendance_date)
);
CREATE INDEX IF NOT EXISTS campus_attendance_pending_idx ON campus_attendance_checkins(status,checked_in_at DESC);
CREATE INDEX IF NOT EXISTS campus_attendance_student_idx ON campus_attendance_checkins(student_user_id,checked_in_at DESC);
