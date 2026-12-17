-- GIIT Library circulation and reservation review.
ALTER TABLE library_reservations
 ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
 ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS library_loans (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 book_id UUID NOT NULL REFERENCES library_catalog(id) ON DELETE RESTRICT,
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE RESTRICT,
 issued_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 due_date DATE NOT NULL,
 returned_at TIMESTAMPTZ,
 status TEXT NOT NULL DEFAULT 'issued' CHECK(status IN ('issued','returned')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS library_loans_status_due_idx ON library_loans(status,due_date);
CREATE INDEX IF NOT EXISTS library_loans_student_idx ON library_loans(student_user_id,created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS library_active_book_student_unique ON library_loans(book_id,student_user_id) WHERE status='issued';
