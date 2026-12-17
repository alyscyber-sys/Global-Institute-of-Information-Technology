ALTER TABLE notification_delivery_log
  ADD COLUMN IF NOT EXISTS invoice_id UUID REFERENCES student_invoices(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS notification_delivery_invoice_idx
  ON notification_delivery_log(invoice_id, created_at DESC)
  WHERE invoice_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS student_invoices_due_idx
  ON student_invoices(due_date, status)
  WHERE status = 'issued';
