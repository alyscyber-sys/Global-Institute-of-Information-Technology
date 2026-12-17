-- GIIT HR workspace: auditable leave requests and privacy-minimised staff directory.
CREATE TABLE IF NOT EXISTS hr_leave_requests (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 requester_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 leave_type TEXT NOT NULL CHECK (leave_type IN ('Annual leave','Study leave','Maternity leave','Paternity leave','Compassionate leave','Unpaid leave','Other authorised leave')),
 start_date DATE NOT NULL,
 end_date DATE NOT NULL,
 reason TEXT NOT NULL CHECK (char_length(reason) BETWEEN 15 AND 1000),
 status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','under_review','needs_information','approved','rejected')),
 reviewer_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 reviewer_notes TEXT CHECK (reviewer_notes IS NULL OR char_length(reviewer_notes)<=1000),
 reviewed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CONSTRAINT hr_leave_date_order CHECK (end_date>=start_date)
);
CREATE INDEX IF NOT EXISTS hr_leave_requests_status_idx ON hr_leave_requests(status,created_at DESC);
CREATE INDEX IF NOT EXISTS hr_leave_requests_requester_idx ON hr_leave_requests(requester_user_id,created_at DESC);
