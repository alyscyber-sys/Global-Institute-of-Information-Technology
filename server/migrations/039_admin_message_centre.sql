ALTER TABLE user_notifications
 ADD COLUMN IF NOT EXISTS requires_acknowledgement boolean NOT NULL DEFAULT false,
 ADD COLUMN IF NOT EXISTS acknowledged_at timestamptz,
 ADD COLUMN IF NOT EXISTS sender_user_id uuid REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS user_notifications_pending_ack_idx
 ON user_notifications(recipient_user_id,created_at DESC)
 WHERE requires_acknowledgement=true AND acknowledged_at IS NULL;
