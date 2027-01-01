-- Public GIIT News submissions. Public contributors cannot publish directly.
CREATE TABLE IF NOT EXISTS news_public_submissions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 full_name TEXT NOT NULL,
 email TEXT NOT NULL,
 affiliation TEXT,
 headline TEXT NOT NULL,
 category_id UUID REFERENCES news_categories(id) ON DELETE SET NULL,
 summary TEXT NOT NULL,
 body TEXT NOT NULL,
 source_notes TEXT,
 image_url TEXT,
 image_credit TEXT,
 attribution_consent BOOLEAN NOT NULL DEFAULT false,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','converted','declined','spam')),
 article_id UUID REFERENCES news_articles(id) ON DELETE SET NULL,
 reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
 reviewed_at TIMESTAMPTZ,
 review_note TEXT,
 submitted_ip_hash TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS news_public_submissions_queue_idx
 ON news_public_submissions(status,created_at DESC);
CREATE INDEX IF NOT EXISTS news_public_submissions_email_idx
 ON news_public_submissions(lower(email),created_at DESC);
ALTER TABLE news_articles ADD COLUMN IF NOT EXISTS contributor_name TEXT;
