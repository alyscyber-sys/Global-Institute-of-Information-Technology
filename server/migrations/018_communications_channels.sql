ALTER TABLE notification_delivery_log
 DROP CONSTRAINT IF EXISTS notification_delivery_log_channel_check;

ALTER TABLE notification_delivery_log
 ADD CONSTRAINT notification_delivery_log_channel_check
 CHECK (channel IN ('email','sms','whatsapp'));
