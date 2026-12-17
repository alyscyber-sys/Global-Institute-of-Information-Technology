-- GIIT Newsroom CMS: editorial workflow, versioning, scheduling and public publication.
CREATE TABLE IF NOT EXISTS news_categories (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 name TEXT NOT NULL,
 slug TEXT NOT NULL UNIQUE,
 description TEXT,
 parent_id UUID REFERENCES news_categories(id) ON DELETE SET NULL,
 is_active BOOLEAN NOT NULL DEFAULT true,
 created_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS news_tags (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 name TEXT NOT NULL UNIQUE,
 slug TEXT NOT NULL UNIQUE,
 created_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS news_articles (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 slug TEXT NOT NULL UNIQUE,
 headline TEXT NOT NULL,
 subtitle TEXT,
 summary TEXT NOT NULL,
 body TEXT NOT NULL DEFAULT '',
 category_id UUID REFERENCES news_categories(id) ON DELETE SET NULL,
 author_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 editor_id UUID REFERENCES users(id) ON DELETE SET NULL,
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','submitted','under_review','revision_requested','approved','scheduled','published','archived','rejected','deleted')),
 visibility TEXT NOT NULL DEFAULT 'public' CHECK(visibility IN ('public','internal')),
 language TEXT NOT NULL DEFAULT 'en',
 featured_image_id UUID,
 seo_title TEXT,
 seo_description TEXT,
 canonical_url TEXT,
 social_image_url TEXT,
 location TEXT,
 event_date TIMESTAMPTZ,
 publish_at TIMESTAMPTZ,
 published_at TIMESTAMPTZ,
 expires_at TIMESTAMPTZ,
 archived_at TIMESTAMPTZ,
 is_featured BOOLEAN NOT NULL DEFAULT false,
 is_breaking BOOLEAN NOT NULL DEFAULT false,
 is_pinned BOOLEAN NOT NULL DEFAULT false,
 priority SMALLINT NOT NULL DEFAULT 0 CHECK(priority BETWEEN 0 AND 10),
 allow_comments BOOLEAN NOT NULL DEFAULT false,
 view_count BIGINT NOT NULL DEFAULT 0,
 version_no INTEGER NOT NULL DEFAULT 1,
 revision_notes TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS news_articles_public_idx ON news_articles(published_at DESC) WHERE status='published' AND visibility='public';
CREATE INDEX IF NOT EXISTS news_articles_workflow_idx ON news_articles(status,updated_at DESC);
CREATE INDEX IF NOT EXISTS news_articles_schedule_idx ON news_articles(publish_at) WHERE status='scheduled';
CREATE INDEX IF NOT EXISTS news_articles_author_idx ON news_articles(author_id,created_at DESC);
CREATE INDEX IF NOT EXISTS news_articles_search_idx ON news_articles USING GIN(to_tsvector('english',coalesce(headline,'')||' '||coalesce(subtitle,'')||' '||coalesce(summary,'')||' '||coalesce(body,'')));
CREATE TABLE IF NOT EXISTS news_article_tags (
 article_id UUID NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
 tag_id UUID NOT NULL REFERENCES news_tags(id) ON DELETE CASCADE,
 PRIMARY KEY(article_id,tag_id)
);
CREATE TABLE IF NOT EXISTS news_article_versions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 article_id UUID NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
 version_no INTEGER NOT NULL,
 snapshot JSONB NOT NULL,
 change_note TEXT,
 changed_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(article_id,version_no)
);
CREATE TABLE IF NOT EXISTS news_workflow_history (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 article_id UUID NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
 from_status TEXT,
 to_status TEXT NOT NULL,
 actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
 comment TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS news_media (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 original_name TEXT NOT NULL,
 storage_name TEXT NOT NULL UNIQUE,
 mime_type TEXT NOT NULL,
 file_size BIGINT NOT NULL CHECK(file_size>0),
 alt_text TEXT NOT NULL,
 caption TEXT,
 credit TEXT,
 copyright TEXT,
 width INTEGER,
 height INTEGER,
 uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE news_articles ADD CONSTRAINT news_articles_featured_media_fk FOREIGN KEY(featured_image_id) REFERENCES news_media(id) ON DELETE SET NULL;
CREATE TABLE IF NOT EXISTS news_article_media (
 article_id UUID NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
 media_id UUID NOT NULL REFERENCES news_media(id) ON DELETE CASCADE,
 sort_order INTEGER NOT NULL DEFAULT 0,
 role TEXT NOT NULL DEFAULT 'inline' CHECK(role IN ('featured','inline','gallery','attachment')),
 caption TEXT,
 PRIMARY KEY(article_id,media_id,role)
);
CREATE TABLE IF NOT EXISTS news_breaking_notices (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 article_id UUID NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
 banner_text TEXT NOT NULL,
 priority SMALLINT NOT NULL DEFAULT 5 CHECK(priority BETWEEN 1 AND 10),
 starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 expires_at TIMESTAMPTZ NOT NULL,
 active BOOLEAN NOT NULL DEFAULT true,
 created_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS news_analytics (
 id BIGSERIAL PRIMARY KEY,
 article_id UUID NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
 event_type TEXT NOT NULL CHECK(event_type IN ('view','share','download','print')),
 anonymous_visitor_hash TEXT,
 referrer_host TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS news_analytics_article_idx ON news_analytics(article_id,created_at DESC);
CREATE TABLE IF NOT EXISTS news_homepage_slots (
 slot TEXT NOT NULL,
 article_id UUID NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
 sort_order SMALLINT NOT NULL DEFAULT 0,
 starts_at TIMESTAMPTZ,
 ends_at TIMESTAMPTZ,
 updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 PRIMARY KEY(slot,article_id)
);
CREATE TABLE IF NOT EXISTS news_comments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 article_id UUID NOT NULL REFERENCES news_articles(id) ON DELETE CASCADE,
 display_name TEXT NOT NULL,
 email_hash TEXT NOT NULL,
 body TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','spam')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS news_subscribers (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 email TEXT NOT NULL UNIQUE,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','active','unsubscribed')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS news_seo_metadata (
 article_id UUID PRIMARY KEY REFERENCES news_articles(id) ON DELETE CASCADE,
 keywords TEXT[] NOT NULL DEFAULT '{}',
 schema_json JSONB NOT NULL DEFAULT '{}'::jsonb,
 robots TEXT NOT NULL DEFAULT 'index,follow'
);
CREATE TABLE IF NOT EXISTS news_homepage_configuration (
 id SMALLINT PRIMARY KEY DEFAULT 1 CHECK(id=1),
 hero_carousel_enabled BOOLEAN NOT NULL DEFAULT true,
 show_trending BOOLEAN NOT NULL DEFAULT true,
 updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO news_homepage_configuration(id) VALUES(1) ON CONFLICT DO NOTHING;
INSERT INTO roles(code,name) VALUES
 ('super_administrator','GIIT Super Administrator'),
 ('news_administrator','News Administrator'),
 ('news_editor','News Editor'),
 ('news_author','News Author')
ON CONFLICT(code) DO NOTHING;
INSERT INTO permissions(code,description) VALUES
 ('news:read_admin','Access newsroom workspace'),
 ('news:create','Create news articles'),
 ('news:submit','Submit own articles for editorial review'),
 ('news:edit_own','Edit own news drafts'),
 ('news:edit_assigned','Edit assigned articles'),
 ('news:review','Review and request revisions'),
 ('news:approve','Approve articles for publication'),
 ('news:publish','Publish approved articles'),
 ('news:schedule','Schedule and expire articles'),
 ('news:archive','Archive and restore articles'),
 ('news:delete','Soft-delete and restore articles'),
 ('news:media','Manage newsroom media'),
 ('news:taxonomy','Manage news categories and tags'),
 ('news:feature','Manage homepage featured stories'),
 ('news:analytics','View newsroom analytics'),
 ('news:seo','Manage SEO metadata'),
 ('news:roles','Manage newsroom role assignments'),
 ('news:audit','View newsroom audit history'),
 ('news:settings','Manage newsroom configuration')
ON CONFLICT(code) DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code='super_administrator'
ON CONFLICT DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p ON p.code IN
 ('news:read_admin','news:create','news:edit_own','news:edit_assigned','news:review','news:approve','news:publish','news:schedule','news:archive','news:media','news:taxonomy','news:feature','news:analytics','news:seo')
WHERE r.code='news_administrator' ON CONFLICT DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p ON p.code IN
 ('news:read_admin','news:edit_own','news:edit_assigned','news:review','news:approve','news:publish','news:feature','news:analytics')
WHERE r.code='news_editor' ON CONFLICT DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p ON p.code IN
 ('news:read_admin','news:create','news:submit','news:edit_own','news:media')
WHERE r.code='news_author' ON CONFLICT DO NOTHING;
-- Existing system administrators retain complete newsroom control.
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code IN ('administrator','system_administrator')
ON CONFLICT DO NOTHING;
-- Legacy content editors are given editorial review capabilities, not super-admin rights.
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p ON p.code IN ('news:read_admin','news:edit_assigned','news:review','news:approve','news:publish','news:feature')
WHERE r.code='content_editor' ON CONFLICT DO NOTHING;
