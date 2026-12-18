CREATE TABLE IF NOT EXISTS gmail_oauth_states (
  state_hash CHAR(64) PRIMARY KEY,
  admin_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS gmail_oauth_states_expiry_idx ON gmail_oauth_states(expires_at);
