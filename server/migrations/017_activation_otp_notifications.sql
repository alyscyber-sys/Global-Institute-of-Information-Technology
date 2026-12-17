CREATE TABLE IF NOT EXISTS account_activation_otps (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 code_hash TEXT NOT NULL,
 expires_at TIMESTAMPTZ NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
 used_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activation_otp_user_idx ON account_activation_otps(user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS notification_delivery_log (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 recipient TEXT NOT NULL,
 channel TEXT NOT NULL CHECK (channel IN ('email','sms')),
 template TEXT NOT NULL,
 status TEXT NOT NULL CHECK (status IN ('sent','failed','pending')),
 provider_message TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notification_delivery_recent_idx ON notification_delivery_log(created_at DESC);
