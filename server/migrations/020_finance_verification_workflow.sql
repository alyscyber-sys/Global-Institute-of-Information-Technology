CREATE TABLE IF NOT EXISTS finance_payment_submissions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE RESTRICT,
 invoice_id UUID NOT NULL REFERENCES student_invoices(id) ON DELETE RESTRICT,
 amount_ugx BIGINT NOT NULL CHECK (amount_ugx > 0),
 payment_method TEXT NOT NULL CHECK (payment_method IN ('mtn_mobile_money','airtel_money','bank_transfer','bank_deposit','visa_mastercard','payment_voucher','other')),
 payer_reference TEXT NOT NULL CHECK (char_length(payer_reference) BETWEEN 4 AND 120),
 payment_date DATE NOT NULL,
 student_note TEXT,
 verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending','verified','rejected')),
 finance_note TEXT,
 verified_by UUID REFERENCES users(id),
 verified_at TIMESTAMPTZ,
 ledger_payment_id UUID REFERENCES student_payments(id) ON DELETE RESTRICT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE finance_payment_submissions ADD COLUMN IF NOT EXISTS evidence_storage_key TEXT;
ALTER TABLE finance_payment_submissions ADD COLUMN IF NOT EXISTS evidence_original_filename TEXT;
ALTER TABLE finance_payment_submissions ADD COLUMN IF NOT EXISTS evidence_mime_type TEXT;
ALTER TABLE finance_payment_submissions ADD COLUMN IF NOT EXISTS evidence_size_bytes INTEGER;
CREATE UNIQUE INDEX IF NOT EXISTS finance_submission_reference_unique ON finance_payment_submissions(lower(payer_reference));
CREATE INDEX IF NOT EXISTS finance_submission_student_idx ON finance_payment_submissions(student_user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS finance_submission_queue_idx ON finance_payment_submissions(verification_status,created_at ASC);
ALTER TABLE student_payments ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES users(id);
ALTER TABLE student_payments ADD COLUMN IF NOT EXISTS payment_date DATE;
ALTER TABLE student_payments ADD COLUMN IF NOT EXISTS ledger_reference TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS student_payment_ledger_reference_unique ON student_payments(ledger_reference) WHERE ledger_reference IS NOT NULL;
