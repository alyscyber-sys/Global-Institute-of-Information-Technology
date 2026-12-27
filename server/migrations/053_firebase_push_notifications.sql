-- GIIT FCM device registration and durable push-delivery queue.
CREATE TABLE IF NOT EXISTS user_push_devices (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 token text NOT NULL UNIQUE,
 platform varchar(24) NOT NULL DEFAULT 'web',
 user_agent varchar(500),
 enabled boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(),
 consented_at timestamptz NOT NULL DEFAULT now(),
 last_seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS user_push_devices_user_idx ON user_push_devices(user_id) WHERE enabled=true;

CREATE TABLE IF NOT EXISTS notification_push_outbox (
 notification_id uuid PRIMARY KEY REFERENCES user_notifications(id) ON DELETE CASCADE,
 status varchar(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','delivered','failed')),
 attempts integer NOT NULL DEFAULT 0,
 available_at timestamptz NOT NULL DEFAULT now(),
 locked_at timestamptz,
 last_error varchar(1000),
 created_at timestamptz NOT NULL DEFAULT now(),
 delivered_at timestamptz
);
CREATE INDEX IF NOT EXISTS notification_push_outbox_pending_idx
 ON notification_push_outbox(status,available_at,created_at) WHERE status IN ('pending','processing');

CREATE OR REPLACE FUNCTION giit_queue_push_notification() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS (SELECT 1 FROM user_push_devices d WHERE d.user_id=NEW.recipient_user_id AND d.enabled=true) THEN
  INSERT INTO notification_push_outbox(notification_id) VALUES(NEW.id)
  ON CONFLICT(notification_id) DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_user_notification_push_queue ON user_notifications;
CREATE TRIGGER giit_user_notification_push_queue
 AFTER INSERT ON user_notifications
 FOR EACH ROW EXECUTE FUNCTION giit_queue_push_notification();
