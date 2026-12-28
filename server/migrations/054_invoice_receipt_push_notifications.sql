-- Extend GIIT push notifications to invoice settlement/cancellation and official receipts.
-- Invoice issuance, payment submission/review and reminders already flow through
-- finance_notifications; the existing bridge queues those notices for FCM.

CREATE OR REPLACE FUNCTION giit_notify_invoice_status_event()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('paid', 'cancelled') THEN
    PERFORM giit_notify_user(
      NEW.student_user_id,
      'student',
      'finance',
      CASE WHEN NEW.status = 'paid' THEN 'Invoice fully settled' ELSE 'Invoice cancelled' END,
      CASE
        WHEN NEW.status = 'paid' THEN
          'Your GIIT invoice ' || NEW.invoice_number || ' has been fully settled. Open Finance > My Invoices to review the updated balance.'
        ELSE
          'Your GIIT invoice ' || NEW.invoice_number || ' has been cancelled. Open Finance > My Invoices for details.'
      END,
      'student_invoice',
      NEW.id,
      'invoice-status:' || NEW.id || ':' || NEW.status,
      '/portal/finance'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS giit_invoice_status_push_notification ON student_invoices;
CREATE TRIGGER giit_invoice_status_push_notification
AFTER UPDATE OF status ON student_invoices
FOR EACH ROW
EXECUTE FUNCTION giit_notify_invoice_status_event();

CREATE OR REPLACE FUNCTION giit_notify_receipt_issued_event()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  invoice_number_value text;
BEGIN
  SELECT invoice_number
    INTO invoice_number_value
    FROM student_invoices
   WHERE id = NEW.invoice_id;

  PERFORM giit_notify_user(
    NEW.student_user_id,
    'student',
    'finance',
    'Official payment receipt issued',
    'GIIT has issued receipt ' || NEW.receipt_number ||
      ' for UGX ' || to_char(NEW.amount_ugx, 'FM999,999,999,999,990') ||
      ' against invoice ' || COALESCE(invoice_number_value, 'your invoice') ||
      '. Open Finance > Receipts to view it.',
    'finance_receipt',
    NEW.id,
    'finance-receipt-issued:' || NEW.id,
    '/portal/finance'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS giit_receipt_issued_push_notification ON finance_receipts;
CREATE TRIGGER giit_receipt_issued_push_notification
AFTER INSERT ON finance_receipts
FOR EACH ROW
EXECUTE FUNCTION giit_notify_receipt_issued_event();
