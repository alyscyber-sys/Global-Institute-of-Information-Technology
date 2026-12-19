ALTER TABLE contact_centre_messages
  ADD COLUMN IF NOT EXISTS gmail_thread_id text;

CREATE TABLE IF NOT EXISTS contact_centre_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_message_id uuid REFERENCES contact_centre_messages(id) ON DELETE SET NULL,
  gmail_message_id text NOT NULL UNIQUE,
  gmail_thread_id text NOT NULL,
  sender_email text NOT NULL,
  sender_name text,
  subject text NOT NULL,
  body text NOT NULL DEFAULT '',
  received_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS contact_centre_replies_recent_idx
  ON contact_centre_replies(received_at DESC);
CREATE INDEX IF NOT EXISTS contact_centre_replies_message_idx
  ON contact_centre_replies(contact_message_id, received_at DESC);
