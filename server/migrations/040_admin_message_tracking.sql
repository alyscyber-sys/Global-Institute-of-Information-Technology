ALTER TABLE user_notifications ADD COLUMN IF NOT EXISTS message_batch_id uuid;
CREATE INDEX IF NOT EXISTS user_notifications_message_batch_idx ON user_notifications(message_batch_id,created_at DESC) WHERE message_batch_id IS NOT NULL;
