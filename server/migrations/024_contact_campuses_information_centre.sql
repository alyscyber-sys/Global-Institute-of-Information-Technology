-- GIIT Contact & Campuses information centre
CREATE TABLE IF NOT EXISTS campuses (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 code TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL,
 campus_type TEXT NOT NULL DEFAULT 'study_location' CHECK (campus_type IN ('main','branch','study_location','administrative')),
 address TEXT NOT NULL,
 postal_address TEXT,
 city TEXT NOT NULL,
 country TEXT NOT NULL DEFAULT 'Uganda',
 latitude NUMERIC(10,7),
 longitude NUMERIC(10,7),
 overview TEXT,
 public_email TEXT,
 public_phone TEXT,
 whatsapp_phone TEXT,
 map_url TEXT,
 virtual_tour_url TEXT,
 status TEXT NOT NULL DEFAULT 'listed' CHECK (status IN ('listed','temporarily_closed','inactive')),
 public_visible BOOLEAN NOT NULL DEFAULT true,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO campuses(code,name,campus_type,address,postal_address,city,overview,status)
VALUES
 ('KLA-MAIN','Kampala campus','main','Haruna Towers, Wandegeya, Kampala, Uganda','P.O. Box 16759, Kampala, Uganda','Kampala','GIIT listed main campus location. Contact the institute to confirm office and service availability.','listed'),
 ('JINJA-STUDY','Jinja study location','study_location','Light Arcade, Plot 80, Main Street, Jinja City, Uganda',NULL,'Jinja','GIIT listed study location. Confirm programme and service availability before travelling.','listed')
ON CONFLICT(code) DO NOTHING;

CREATE TABLE IF NOT EXISTS departments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 code TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL,
 description TEXT,
 public_email TEXT,
 public_phone TEXT,
 extension TEXT,
 office_location TEXT,
 campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
 head_staff_id UUID,
 public_visible BOOLEAN NOT NULL DEFAULT true,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO departments(code,name,description)
VALUES
 ('ADMISSIONS','Admissions','Applications, entry requirements and admission status.'),
 ('FINANCE','Finance','Fees, invoices, payment evidence and student account enquiries.'),
 ('REGISTRY','Academic Registry','Registration, academic records and programme information.'),
 ('ICT','ICT Support','Digital campus access and technical assistance.'),
 ('LIBRARY','Library','Learning resources and library services.'),
 ('RESEARCH','Research Office','Research, innovation and institutional partnerships.'),
 ('STUDENT-AFFAIRS','Student Affairs','Student welfare, guidance and support.'),
 ('HR','Human Resources','Employment and staff enquiries.'),
 ('ADMIN','Administration','General institutional enquiries.')
ON CONFLICT(code) DO NOTHING;

CREATE TABLE IF NOT EXISTS staff_directory (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
 full_name TEXT NOT NULL,
 job_title TEXT NOT NULL,
 public_email TEXT,
 public_phone TEXT,
 campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
 biography TEXT,
 photo_path TEXT,
 public_visible BOOLEAN NOT NULL DEFAULT false,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE departments DROP CONSTRAINT IF EXISTS departments_head_staff_id_fkey;
ALTER TABLE departments ADD CONSTRAINT departments_head_staff_id_fkey FOREIGN KEY(head_staff_id) REFERENCES staff_directory(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS office_hours (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 campus_id UUID REFERENCES campuses(id) ON DELETE CASCADE,
 department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
 weekday SMALLINT NOT NULL CHECK(weekday BETWEEN 0 AND 6),
 opens_at TIME,
 closes_at TIME,
 is_closed BOOLEAN NOT NULL DEFAULT false,
 note TEXT,
 updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK ((is_closed=true) OR (opens_at IS NOT NULL AND closes_at IS NOT NULL AND closes_at>opens_at))
);
CREATE UNIQUE INDEX IF NOT EXISTS office_hours_scope_day_idx ON office_hours(COALESCE(campus_id,'00000000-0000-0000-0000-000000000000'::uuid),COALESCE(department_id,'00000000-0000-0000-0000-000000000000'::uuid),weekday);

CREATE TABLE IF NOT EXISTS contact_inquiries (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 reference_code TEXT NOT NULL UNIQUE,
 full_name TEXT NOT NULL,
 email TEXT NOT NULL,
 phone TEXT,
 campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
 department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
 subject TEXT NOT NULL,
 message TEXT NOT NULL,
 preferred_contact TEXT NOT NULL DEFAULT 'email' CHECK(preferred_contact IN ('email','phone','whatsapp')),
 status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','assigned','in_progress','resolved','closed','spam')),
 assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
 source_ip_hash TEXT,
 user_agent TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 resolved_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS contact_inquiries_queue_idx ON contact_inquiries(status,created_at DESC);
CREATE INDEX IF NOT EXISTS contact_inquiries_email_idx ON contact_inquiries(lower(email),created_at DESC);

CREATE TABLE IF NOT EXISTS support_tickets (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 ticket_number TEXT NOT NULL UNIQUE,
 inquiry_id UUID REFERENCES contact_inquiries(id) ON DELETE SET NULL,
 requester_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 requester_name TEXT NOT NULL,
 requester_email TEXT NOT NULL,
 requester_phone TEXT,
 department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
 subject TEXT NOT NULL,
 description TEXT NOT NULL,
 priority TEXT NOT NULL DEFAULT 'normal' CHECK(priority IN ('low','normal','high','urgent')),
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','assigned','in_progress','waiting_on_requester','resolved','closed')),
 assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 closed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS support_tickets_queue_idx ON support_tickets(status,priority,created_at DESC);

CREATE TABLE IF NOT EXISTS support_ticket_messages (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 ticket_id UUID NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
 author_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 author_name TEXT NOT NULL,
 message TEXT NOT NULL,
 is_internal BOOLEAN NOT NULL DEFAULT false,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS support_ticket_messages_ticket_idx ON support_ticket_messages(ticket_id,created_at);

CREATE TABLE IF NOT EXISTS visitor_bookings (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 booking_reference TEXT NOT NULL UNIQUE,
 full_name TEXT NOT NULL,
 email TEXT NOT NULL,
 phone TEXT,
 campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE RESTRICT,
 visit_date DATE NOT NULL,
 visit_time TIME NOT NULL,
 visitor_count SMALLINT NOT NULL DEFAULT 1 CHECK(visitor_count BETWEEN 1 AND 20),
 purpose TEXT NOT NULL,
 department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
 accessibility_needs TEXT,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','rescheduled','completed','cancelled','declined')),
 reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
 review_note TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS visitor_bookings_queue_idx ON visitor_bookings(status,visit_date,visit_time);

CREATE TABLE IF NOT EXISTS downloads (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 title TEXT NOT NULL,
 description TEXT,
 category TEXT NOT NULL CHECK(category IN ('campus_map','admission_guide','academic_calendar','fee_structure','student_handbook','prospectus','research_brochure','visitor_guide','other')),
 file_name TEXT NOT NULL,
 storage_path TEXT NOT NULL UNIQUE,
 mime_type TEXT NOT NULL,
 file_size BIGINT NOT NULL CHECK(file_size>0),
 version_label TEXT,
 published BOOLEAN NOT NULL DEFAULT false,
 uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS downloads_public_idx ON downloads(category,created_at DESC) WHERE published=true;

CREATE TABLE IF NOT EXISTS announcements (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 title TEXT NOT NULL,
 summary TEXT NOT NULL,
 category TEXT NOT NULL CHECK(category IN ('admissions','event','research','scholarship','campus_notice','academic_update','general')),
 published BOOLEAN NOT NULL DEFAULT false,
 publish_from TIMESTAMPTZ,
 publish_until TIMESTAMPTZ,
 created_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS announcements_public_idx ON announcements(publish_from DESC) WHERE published=true;

CREATE TABLE IF NOT EXISTS events (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 title TEXT NOT NULL,
 description TEXT,
 campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
 starts_at TIMESTAMPTZ NOT NULL,
 ends_at TIMESTAMPTZ,
 venue TEXT,
 registration_url TEXT,
 published BOOLEAN NOT NULL DEFAULT false,
 created_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(ends_at IS NULL OR ends_at>=starts_at)
);
CREATE INDEX IF NOT EXISTS events_public_idx ON events(starts_at) WHERE published=true;

CREATE TABLE IF NOT EXISTS faqs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 question TEXT NOT NULL,
 answer TEXT NOT NULL,
 category TEXT NOT NULL DEFAULT 'general',
 sort_order INTEGER NOT NULL DEFAULT 0,
 published BOOLEAN NOT NULL DEFAULT false,
 created_by UUID REFERENCES users(id) ON DELETE SET NULL,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS faqs_public_idx ON faqs(category,sort_order) WHERE published=true;

CREATE TABLE IF NOT EXISTS campus_maps (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 campus_id UUID NOT NULL REFERENCES campuses(id) ON DELETE CASCADE,
 title TEXT NOT NULL,
 map_url TEXT,
 embed_url TEXT,
 directions_url TEXT,
 published BOOLEAN NOT NULL DEFAULT false,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS campus_gallery (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
 title TEXT NOT NULL,
 caption TEXT,
 image_path TEXT NOT NULL,
 alt_text TEXT NOT NULL,
 sort_order INTEGER NOT NULL DEFAULT 0,
 published BOOLEAN NOT NULL DEFAULT false,
 uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS social_links (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 platform TEXT NOT NULL CHECK(platform IN ('facebook','linkedin','instagram','youtube','tiktok','x','whatsapp','telegram','other')),
 label TEXT NOT NULL,
 url TEXT NOT NULL CHECK(url LIKE 'https://%'),
 public_visible BOOLEAN NOT NULL DEFAULT false,
 verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
 verified_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS contact_analytics (
 id BIGSERIAL PRIMARY KEY,
 event_type TEXT NOT NULL,
 campus_id UUID REFERENCES campuses(id) ON DELETE SET NULL,
 department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
 anonymous_session_hash TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS contact_analytics_created_idx ON contact_analytics(created_at DESC);

INSERT INTO permissions(code,description) VALUES
 ('contact:manage','Manage public contact directory, inquiries and campus information'),
 ('support:manage','Manage GIIT support tickets and visitor bookings')
ON CONFLICT(code) DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code IN ('administrator','system_administrator') AND p.code IN ('contact:manage','support:manage')
ON CONFLICT DO NOTHING;
