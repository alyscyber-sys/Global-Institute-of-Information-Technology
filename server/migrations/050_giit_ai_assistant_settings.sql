CREATE TABLE IF NOT EXISTS giit_ai_assistant_settings (
  id SMALLINT PRIMARY KEY CHECK (id = 1),
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO giit_ai_assistant_settings (id, enabled)
VALUES (1, FALSE)
ON CONFLICT (id) DO NOTHING;
