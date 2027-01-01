-- Durable, idempotent Gmail distribution for published GIIT public news.
CREATE TABLE IF NOT EXISTS news_email_outbox (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 article_id uuid NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 recipient_email text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','sent','failed')),
 attempts integer NOT NULL DEFAULT 0,
 available_at timestamptz NOT NULL DEFAULT now(),
 locked_at timestamptz,
 provider_message_id text,
 last_error varchar(1000),
 created_at timestamptz NOT NULL DEFAULT now(),
 sent_at timestamptz,
 UNIQUE(article_id,user_id)
);
CREATE INDEX IF NOT EXISTS news_email_outbox_pending_idx
 ON news_email_outbox(status,available_at,created_at)
 WHERE status IN ('pending','processing');
CREATE INDEX IF NOT EXISTS news_email_outbox_article_idx
 ON news_email_outbox(article_id,status);
