CREATE TABLE IF NOT EXISTS finance_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audience text NOT NULL CHECK (audience IN ('finance','student')),
  recipient_user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  title varchar(180) NOT NULL,
  message varchar(1000) NOT NULL,
  entity_type varchar(80),
  entity_id uuid,
  dedupe_key varchar(240) NOT NULL UNIQUE,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((audience='finance' AND recipient_user_id IS NULL) OR (audience='student' AND recipient_user_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS finance_notifications_finance_unread_idx ON finance_notifications(created_at DESC) WHERE audience='finance' AND read_at IS NULL;
CREATE INDEX IF NOT EXISTS finance_notifications_student_idx ON finance_notifications(recipient_user_id,created_at DESC) WHERE audience='student';
