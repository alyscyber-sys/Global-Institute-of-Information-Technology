CREATE TABLE IF NOT EXISTS student_support_tickets (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE CASCADE,
 category TEXT NOT NULL,
 subject TEXT NOT NULL CHECK (char_length(subject) BETWEEN 5 AND 120),
 description TEXT NOT NULL CHECK (char_length(description) BETWEEN 15 AND 4000),
 status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved','closed')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS library_catalog (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 accession_number TEXT NOT NULL UNIQUE,
 title TEXT NOT NULL,
 author TEXT,
 category TEXT,
 available_copies INTEGER NOT NULL DEFAULT 0 CHECK (available_copies >= 0),
 active BOOLEAN NOT NULL DEFAULT true,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS library_reservations (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE CASCADE,
 book_id UUID NOT NULL REFERENCES library_catalog(id) ON DELETE RESTRICT,
 status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','approved','fulfilled','cancelled','rejected')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS library_active_reservation_unique ON library_reservations(student_user_id,book_id) WHERE status IN ('requested','approved');
CREATE INDEX IF NOT EXISTS student_tickets_idx ON student_support_tickets(student_user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS library_reservations_student_idx ON library_reservations(student_user_id,created_at DESC);
