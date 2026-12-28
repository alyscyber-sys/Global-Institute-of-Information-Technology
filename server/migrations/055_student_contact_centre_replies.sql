CREATE TABLE IF NOT EXISTS contact_centre_student_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_message_id uuid NOT NULL REFERENCES contact_centre_messages(id) ON DELETE CASCADE,
  sender_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 12000),
  provider_message_id text,
  status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent','failed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS contact_centre_student_replies_message_idx
  ON contact_centre_student_replies(contact_message_id,created_at);
