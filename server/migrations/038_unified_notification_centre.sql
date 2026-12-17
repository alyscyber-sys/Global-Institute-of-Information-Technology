-- GIIT unified account notification centre. In-app notices are private to each recipient.
CREATE TABLE IF NOT EXISTS user_notifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 recipient_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 portal varchar(40) NOT NULL,
 category varchar(60) NOT NULL,
 title varchar(180) NOT NULL,
 message varchar(1200) NOT NULL,
 entity_type varchar(80),
 entity_id uuid,
 action_url varchar(500),
 dedupe_key varchar(240) NOT NULL UNIQUE,
 read_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS user_notifications_inbox_idx ON user_notifications(recipient_user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS user_notifications_unread_idx ON user_notifications(recipient_user_id,created_at DESC) WHERE read_at IS NULL;

CREATE OR REPLACE FUNCTION giit_notify_user(
 p_user uuid,p_portal text,p_category text,p_title text,p_message text,
 p_entity_type text,p_entity_id uuid,p_dedupe text,p_action_url text DEFAULT NULL
) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 IF p_user IS NULL OR p_dedupe IS NULL THEN RETURN; END IF;
 INSERT INTO user_notifications(recipient_user_id,portal,category,title,message,entity_type,entity_id,dedupe_key,action_url)
 VALUES(p_user,left(p_portal,40),left(p_category,60),left(p_title,180),left(p_message,1200),p_entity_type,p_entity_id,left(p_dedupe,240),p_action_url)
 ON CONFLICT(dedupe_key) DO NOTHING;
END $$;

CREATE OR REPLACE FUNCTION giit_notify_permission(
 p_permission text,p_portal text,p_category text,p_title text,p_message text,
 p_entity_type text,p_entity_id uuid,p_dedupe text,p_action_url text DEFAULT NULL
) RETURNS void LANGUAGE plpgsql AS $$
DECLARE target record;
BEGIN
 FOR target IN
  SELECT DISTINCT u.id FROM users u
  JOIN user_roles ur ON ur.user_id=u.id
  JOIN role_permissions rp ON rp.role_id=ur.role_id
  JOIN permissions pm ON pm.id=rp.permission_id
  WHERE pm.code=p_permission AND u.status='active' AND u.verification_status='verified'
 LOOP
  PERFORM giit_notify_user(target.id,p_portal,p_category,p_title,p_message,p_entity_type,p_entity_id,p_dedupe||':'||target.id,p_action_url);
 END LOOP;
END $$;

CREATE OR REPLACE FUNCTION giit_notify_admission_event() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target uuid;
BEGIN
 IF TG_OP='INSERT' THEN
  PERFORM giit_notify_permission('admissions:manage','admissions','application','New application received',
   'Application '||NEW.application_number||' was submitted by '||NEW.full_name||'.','admissions_application',NEW.id,
   'admissions:new:'||NEW.id,'/portal/admissions');
 ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
  target:=NEW.student_user_id;
  IF target IS NULL THEN SELECT id INTO target FROM users WHERE lower(email)=lower(NEW.email) AND status='active' ORDER BY created_at DESC LIMIT 1; END IF;
  PERFORM giit_notify_user(target,'admissions','application','Application status updated',
   'Your application '||NEW.application_number||' is now '||replace(NEW.status,'_',' ')||'.',
   'admissions_application',NEW.id,'admissions:status:'||NEW.id||':'||NEW.status,'/portal/admissions');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_admission_notifications ON admissions_applications;
CREATE TRIGGER giit_admission_notifications AFTER INSERT OR UPDATE OF status ON admissions_applications
FOR EACH ROW EXECUTE FUNCTION giit_notify_admission_event();

CREATE OR REPLACE FUNCTION giit_notify_lecturer_request_event() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target uuid;
BEGIN
 IF TG_OP='INSERT' THEN
  PERFORM giit_notify_permission('users:manage','administration','lecturer_access','New lecturer access request',
   'A lecturer access request was submitted by '||NEW.full_name||'.','lecturer_access_request',NEW.id,
   'lecturer-request:new:'||NEW.id,'/portal/staff');
 ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
  target:=NEW.provisioned_user_id;
  IF target IS NULL THEN SELECT id INTO target FROM users WHERE lower(email)=lower(NEW.email) AND status='active' ORDER BY created_at DESC LIMIT 1; END IF;
  PERFORM giit_notify_user(target,'lecturer','access_request','Lecturer access request updated',
   'Your lecturer access request is now '||replace(NEW.status,'_',' ')||'.',
   'lecturer_access_request',NEW.id,'lecturer-request:status:'||NEW.id||':'||NEW.status,'/portal/staff');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_lecturer_request_notifications ON lecturer_access_requests;
CREATE TRIGGER giit_lecturer_request_notifications AFTER INSERT OR UPDATE OF status ON lecturer_access_requests
FOR EACH ROW EXECUTE FUNCTION giit_notify_lecturer_request_event();

CREATE OR REPLACE FUNCTION giit_notify_assignment_event() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target record;
BEGIN
 IF NEW.published AND (TG_OP='INSERT' OR NOT OLD.published) THEN
  FOR target IN SELECT DISTINCT se.student_user_id,cu.code FROM student_enrolments se
   JOIN course_offerings co ON co.id=se.offering_id JOIN course_units cu ON cu.id=co.course_unit_id
   WHERE se.offering_id=NEW.offering_id AND se.status='approved'
  LOOP
   PERFORM giit_notify_user(target.student_user_id,'student','coursework','New assignment published',
    'A new assignment, '||NEW.title||', is available for '||target.code||'.',
    'course_assignment',NEW.id,'assignment:published:'||NEW.id||':'||target.student_user_id,'/portal/academics');
  END LOOP;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_assignment_notifications ON course_assignments;
CREATE TRIGGER giit_assignment_notifications AFTER INSERT OR UPDATE OF published ON course_assignments
FOR EACH ROW EXECUTE FUNCTION giit_notify_assignment_event();

CREATE OR REPLACE FUNCTION giit_notify_submission_event() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE lecturer uuid; assignment_title text;
BEGIN
 SELECT lecturer_user_id,title INTO lecturer,assignment_title FROM course_assignments WHERE id=NEW.assignment_id;
 IF TG_OP='INSERT' THEN
  PERFORM giit_notify_user(lecturer,'lecturer','coursework','Student submitted coursework',
   'A student submitted work for '||coalesce(assignment_title,'an assignment')||'.',
   'course_assignment_submission',NEW.id,'submission:new:'||NEW.id,'/portal/staff');
 ELSIF (NEW.mark IS DISTINCT FROM OLD.mark OR NEW.feedback IS DISTINCT FROM OLD.feedback)
       AND (NEW.mark IS NOT NULL OR coalesce(NEW.feedback,'')<>'') THEN
  PERFORM giit_notify_user(NEW.student_user_id,'student','results','Coursework graded',
   'Your coursework for '||coalesce(assignment_title,'an assignment')||' has been graded or feedback updated.',
   'course_assignment_submission',NEW.id,'submission:graded:'||NEW.id||':'||coalesce(NEW.graded_at::text,now()::text),'/portal/academics');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_submission_notifications ON course_assignment_submissions;
CREATE TRIGGER giit_submission_notifications AFTER INSERT OR UPDATE OF mark,feedback ON course_assignment_submissions
FOR EACH ROW EXECUTE FUNCTION giit_notify_submission_event();

CREATE OR REPLACE FUNCTION giit_notify_result_event() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE course_code text;
BEGIN
 IF NEW.published AND (TG_OP='INSERT' OR NOT OLD.published) THEN
  SELECT code INTO course_code FROM course_units WHERE id=NEW.course_unit_id;
  PERFORM giit_notify_user(NEW.student_user_id,'student','results','Academic result published',
   'A result for '||coalesce(course_code,'your course')||' ('||NEW.semester||') is now available in your portal.',
   'student_result',NEW.id,'result:published:'||NEW.id,'/portal/academics');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_result_notifications ON student_results;
CREATE TRIGGER giit_result_notifications AFTER INSERT OR UPDATE OF published ON student_results
FOR EACH ROW EXECUTE FUNCTION giit_notify_result_event();

CREATE OR REPLACE FUNCTION giit_notify_enrolment_event() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE code text;
BEGIN
 IF NEW.status IS DISTINCT FROM OLD.status THEN
  SELECT cu.code INTO code FROM course_offerings co JOIN course_units cu ON cu.id=co.course_unit_id WHERE co.id=NEW.offering_id;
  PERFORM giit_notify_user(NEW.student_user_id,'student','registration','Course registration updated',
   'Your registration for '||coalesce(code,'a course')||' is now '||replace(NEW.status,'_',' ')||'.',
   'student_enrolment',NEW.id,'enrolment:status:'||NEW.id||':'||NEW.status,'/portal/registration');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_enrolment_notifications ON student_enrolments;
CREATE TRIGGER giit_enrolment_notifications AFTER UPDATE OF status ON student_enrolments
FOR EACH ROW EXECUTE FUNCTION giit_notify_enrolment_event();

CREATE OR REPLACE FUNCTION giit_notify_timetable_event() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE target record; code text; version_key text;
BEGIN
 IF NEW.published AND (TG_OP='INSERT' OR OLD.published IS DISTINCT FROM NEW.published OR OLD.updated_at IS DISTINCT FROM NEW.updated_at) THEN
  SELECT cu.code INTO code FROM course_offerings co JOIN course_units cu ON cu.id=co.course_unit_id WHERE co.id=NEW.offering_id;
  version_key:=coalesce(NEW.updated_at::text,now()::text);
  FOR target IN SELECT DISTINCT student_user_id FROM student_enrolments WHERE offering_id=NEW.offering_id AND status='approved'
  LOOP
   PERFORM giit_notify_user(target.student_user_id,'student','timetable','Timetable updated',
    'A published class schedule for '||coalesce(code,'your course')||' has been added or changed.',
    'course_timetable',NEW.id,'timetable:'||NEW.id||':'||target.student_user_id||':'||version_key,'/portal/academics');
  END LOOP;
  PERFORM giit_notify_user(NEW.lecturer_user_id,'lecturer','timetable','Teaching timetable updated',
   'A published class schedule assigned to you has been added or changed.',
   'course_timetable',NEW.id,'lecturer-timetable:'||NEW.id||':'||version_key,'/portal/staff');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_timetable_notifications ON course_timetable;
CREATE TRIGGER giit_timetable_notifications AFTER INSERT OR UPDATE ON course_timetable
FOR EACH ROW EXECUTE FUNCTION giit_notify_timetable_event();

CREATE OR REPLACE FUNCTION giit_notify_finance_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.audience='student' THEN
  PERFORM giit_notify_user(NEW.recipient_user_id,'student','finance',NEW.title,NEW.message,
   NEW.entity_type,NEW.entity_id,'finance:'||NEW.id,'/portal/finance');
 ELSE
  PERFORM giit_notify_permission('finance:manage','finance','finance',NEW.title,NEW.message,
   NEW.entity_type,NEW.entity_id,'finance:'||NEW.id,'/portal/staff');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_finance_notifications_bridge ON finance_notifications;
CREATE TRIGGER giit_finance_notifications_bridge AFTER INSERT ON finance_notifications
FOR EACH ROW EXECUTE FUNCTION giit_notify_finance_event();

CREATE OR REPLACE FUNCTION giit_notify_hr_leave_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN
  PERFORM giit_notify_permission('hr:manage','hr','leave','New leave request',
   'A staff member submitted a '||replace(NEW.leave_type,'_',' ')||' request for review.',
   'hr_leave_request',NEW.id,'hr-leave:new:'||NEW.id,'/portal/staff');
 ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
  PERFORM giit_notify_user(NEW.requester_user_id,'hr','leave','Leave request updated',
   'Your leave request is now '||replace(NEW.status,'_',' ')||'.',
   'hr_leave_request',NEW.id,'hr-leave:status:'||NEW.id||':'||NEW.status,'/portal/staff');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_hr_leave_notifications ON hr_leave_requests;
CREATE TRIGGER giit_hr_leave_notifications AFTER INSERT OR UPDATE OF status ON hr_leave_requests
FOR EACH ROW EXECUTE FUNCTION giit_notify_hr_leave_event();

CREATE OR REPLACE FUNCTION giit_notify_library_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('published','rejected','archived') THEN
  PERFORM giit_notify_user(NEW.uploaded_by,'library','library','Library resource reviewed',
   'Your resource, '||NEW.title||', was '||NEW.status||'.',
   'library_digital_resource',NEW.id,'library-resource:status:'||NEW.id||':'||NEW.status,'/portal/staff');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_library_resource_notifications ON library_digital_resources;
CREATE TRIGGER giit_library_resource_notifications AFTER UPDATE OF status ON library_digital_resources
FOR EACH ROW EXECUTE FUNCTION giit_notify_library_event();

CREATE OR REPLACE FUNCTION giit_notify_reservation_event() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE book_title text;
BEGIN
 SELECT title INTO book_title FROM library_catalog WHERE id=NEW.book_id;
 IF TG_OP='INSERT' THEN
  PERFORM giit_notify_permission('library:manage','library','reservation','New book reservation',
   'A student reserved '||coalesce(book_title,'a library book')||'.','library_reservation',NEW.id,
   'library-reservation:new:'||NEW.id,'/portal/staff');
 ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
  PERFORM giit_notify_user(NEW.student_user_id,'student','library','Library reservation updated',
   'Your reservation for '||coalesce(book_title,'a library book')||' is now '||replace(NEW.status,'_',' ')||'.',
   'library_reservation',NEW.id,'library-reservation:status:'||NEW.id||':'||NEW.status,'/portal/services');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_library_reservation_notifications ON library_reservations;
CREATE TRIGGER giit_library_reservation_notifications AFTER INSERT OR UPDATE OF status ON library_reservations
FOR EACH ROW EXECUTE FUNCTION giit_notify_reservation_event();

CREATE OR REPLACE FUNCTION giit_notify_alumni_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_TABLE_NAME='alumni_registration_requests' THEN
  IF TG_OP='INSERT' THEN
   PERFORM giit_notify_permission('alumni:manage','alumni','verification','New alumni registration',
    'An alumni registration request was submitted by '||NEW.full_name||'.',
    'alumni_registration_request',NEW.id,'alumni-registration:new:'||NEW.id,'/portal/staff');
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
   PERFORM giit_notify_user(NEW.linked_user_id,'alumni','verification','Alumni registration updated',
    'Your alumni registration is now '||replace(NEW.status,'_',' ')||'.',
    'alumni_registration_request',NEW.id,'alumni-registration:status:'||NEW.id||':'||NEW.status,'/portal/alumni');
  END IF;
 ELSIF TG_TABLE_NAME='alumni_success_stories' THEN
  IF TG_OP='INSERT' THEN
   PERFORM giit_notify_permission('alumni:manage','alumni','moderation','Alumni story submitted',
    'A new alumni success story is awaiting review: '||NEW.title||'.',
    'alumni_success_story',NEW.id,'alumni-story:new:'||NEW.id,'/portal/staff');
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
   PERFORM giit_notify_user(NEW.user_id,'alumni','moderation','Alumni story reviewed',
    'Your story, '||NEW.title||', is now '||replace(NEW.status,'_',' ')||'.',
    'alumni_success_story',NEW.id,'alumni-story:status:'||NEW.id||':'||NEW.status,'/portal/alumni');
  END IF;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_alumni_registration_notifications ON alumni_registration_requests;
CREATE TRIGGER giit_alumni_registration_notifications AFTER INSERT OR UPDATE OF status ON alumni_registration_requests
FOR EACH ROW EXECUTE FUNCTION giit_notify_alumni_event();
DROP TRIGGER IF EXISTS giit_alumni_story_notifications ON alumni_success_stories;
CREATE TRIGGER giit_alumni_story_notifications AFTER INSERT OR UPDATE OF status ON alumni_success_stories
FOR EACH ROW EXECUTE FUNCTION giit_notify_alumni_event();

CREATE OR REPLACE FUNCTION giit_notify_support_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN
  PERFORM giit_notify_permission('support:manage','services','support','New student support request',
   'A student submitted a support request: '||NEW.subject||'.','student_support_ticket',NEW.id,
   'support:new:'||NEW.id,'/portal/staff');
 ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
  PERFORM giit_notify_user(NEW.student_user_id,'student','support','Support request updated',
   'Your support request, '||NEW.subject||', is now '||replace(NEW.status,'_',' ')||'.',
   'student_support_ticket',NEW.id,'support:status:'||NEW.id||':'||NEW.status,'/portal/services');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_support_notifications ON student_support_tickets;
CREATE TRIGGER giit_support_notifications AFTER INSERT OR UPDATE OF status ON student_support_tickets
FOR EACH ROW EXECUTE FUNCTION giit_notify_support_event();

CREATE OR REPLACE FUNCTION giit_notify_campus_attendance_event() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN
  PERFORM giit_notify_user(NEW.student_user_id,'student','attendance','Campus attendance submitted',
   'Your campus attendance check-in has been submitted and is '||replace(NEW.status,'_',' ')||'.',
   'campus_attendance_checkin',NEW.id,'campus-attendance:new:'||NEW.id,'/portal/academics');
 ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
  PERFORM giit_notify_user(NEW.student_user_id,'student','attendance','Campus attendance reviewed',
   'Your campus attendance check-in is now '||replace(NEW.status,'_',' ')||'.',
   'campus_attendance_checkin',NEW.id,'campus-attendance:status:'||NEW.id||':'||NEW.status,'/portal/academics');
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS giit_campus_attendance_notifications ON campus_attendance_checkins;
CREATE TRIGGER giit_campus_attendance_notifications AFTER INSERT OR UPDATE OF status ON campus_attendance_checkins
FOR EACH ROW EXECUTE FUNCTION giit_notify_campus_attendance_event();

-- Backfill unread Finance notices into the shared inbox without changing their legacy read state.
INSERT INTO user_notifications(recipient_user_id,portal,category,title,message,entity_type,entity_id,dedupe_key,created_at)
SELECT recipient_user_id,'student','finance',title,message,entity_type,entity_id,'finance:'||id,created_at
FROM finance_notifications WHERE audience='student' AND recipient_user_id IS NOT NULL
ON CONFLICT(dedupe_key) DO NOTHING;
INSERT INTO user_notifications(recipient_user_id,portal,category,title,message,entity_type,entity_id,dedupe_key,created_at)
SELECT u.id,'finance','finance',n.title,n.message,n.entity_type,n.entity_id,'finance:'||n.id||':'||u.id,n.created_at
FROM finance_notifications n JOIN user_roles ur ON n.audience='finance'
JOIN roles r ON r.id=ur.role_id AND r.code='finance' JOIN users u ON u.id=ur.user_id
WHERE u.status='active' AND u.verification_status='verified'
ON CONFLICT(dedupe_key) DO NOTHING;
