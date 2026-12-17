CREATE TABLE IF NOT EXISTS finance_receipts (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 receipt_number TEXT NOT NULL UNIQUE,
 payment_id UUID NOT NULL UNIQUE REFERENCES student_payments(id) ON DELETE RESTRICT,
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE RESTRICT,
 invoice_id UUID NOT NULL REFERENCES student_invoices(id) ON DELETE RESTRICT,
 amount_ugx BIGINT NOT NULL CHECK(amount_ugx>0),
 issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 issued_by UUID REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS finance_receipts_student_idx ON finance_receipts(student_user_id,issued_at DESC);

CREATE TABLE IF NOT EXISTS finance_scholarship_awards (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE RESTRICT,
 invoice_id UUID REFERENCES student_invoices(id) ON DELETE RESTRICT,
 award_reference TEXT NOT NULL UNIQUE,
 title TEXT NOT NULL,
 award_type TEXT NOT NULL CHECK(award_type IN ('scholarship','bursary','discount','sponsorship')),
 amount_ugx BIGINT NOT NULL CHECK(amount_ugx>0),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','applied')),
 notes TEXT,
 awarded_by UUID REFERENCES users(id),
 approved_by UUID REFERENCES users(id),
 approved_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS finance_awards_student_idx ON finance_scholarship_awards(student_user_id,status,created_at DESC);

CREATE TABLE IF NOT EXISTS finance_installment_plans (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE RESTRICT,
 invoice_id UUID NOT NULL REFERENCES student_invoices(id) ON DELETE RESTRICT,
 plan_reference TEXT NOT NULL UNIQUE,
 status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','completed','cancelled')),
 created_by UUID REFERENCES users(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS finance_installments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 plan_id UUID NOT NULL REFERENCES finance_installment_plans(id) ON DELETE CASCADE,
 sequence_no SMALLINT NOT NULL CHECK(sequence_no BETWEEN 1 AND 24),
 amount_ugx BIGINT NOT NULL CHECK(amount_ugx>0),
 due_date DATE NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','overdue')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(plan_id,sequence_no)
);
CREATE INDEX IF NOT EXISTS finance_installments_due_idx ON finance_installments(due_date,status);
CREATE UNIQUE INDEX IF NOT EXISTS finance_one_active_installment_plan_per_invoice ON finance_installment_plans(invoice_id) WHERE status='active';

CREATE TABLE IF NOT EXISTS finance_clearance_records (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_user_id UUID NOT NULL REFERENCES student_profiles(user_id) ON DELETE RESTRICT,
 academic_year TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('cleared','pending','blocked')),
 outstanding_ugx BIGINT NOT NULL DEFAULT 0 CHECK(outstanding_ugx>=0),
 pending_verification_ugx BIGINT NOT NULL DEFAULT 0 CHECK(pending_verification_ugx>=0),
 reviewed_by UUID REFERENCES users(id),
 reviewed_at TIMESTAMPTZ,
 notes TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(student_user_id,academic_year)
);
CREATE INDEX IF NOT EXISTS finance_clearance_student_idx ON finance_clearance_records(student_user_id,academic_year DESC);
