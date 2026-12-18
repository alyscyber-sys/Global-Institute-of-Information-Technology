CREATE TABLE IF NOT EXISTS gmail_oauth_credentials (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  sender_email TEXT NOT NULL,
  encrypted_refresh_token TEXT NOT NULL,
  iv TEXT NOT NULL,
  auth_tag TEXT NOT NULL,
  connected_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
