-- CampusPortal Initial Schema
-- school_years
CREATE TABLE school_years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  is_active boolean DEFAULT false
);

-- school_settings
CREATE TABLE school_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_name text,
  school_address text,
  school_phone text,
  principal_name text,
  login_banner_message text,
  students_can_view_previous_years boolean DEFAULT true,
  pti_is_open boolean DEFAULT false,
  assignment_color_highlighting_enabled boolean DEFAULT false,
  attendance_absence_threshold int DEFAULT 3,
  attendance_late_threshold int DEFAULT 5
);

-- profiles
CREATE TABLE profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL CHECK (role IN ('STUDENT','TEACHER','ADMIN')),
  first_name text NOT NULL,
  last_name text NOT NULL,
  username text UNIQUE NOT NULL,
  email text,
  password_hash text NOT NULL,
  avatar_url text,
  is_active boolean DEFAULT true
);

-- password_reset_tokens
CREATE TABLE password_reset_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz
);

-- class_sections
CREATE TABLE class_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_code text NOT NULL,
  course_name text NOT NULL,
  teacher_id uuid REFERENCES profiles(id),
  room text,
  school_year_id uuid REFERENCES school_years(id),
  competency_enabled boolean DEFAULT false
);

-- enrollments
CREATE TABLE enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_section_id uuid REFERENCES class_sections(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  school_year_id uuid REFERENCES school_years(id),
  UNIQUE(class_section_id, student_id)
);

-- competency_definitions
CREATE TABLE competency_definitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_section_id uuid REFERENCES class_sections(id) ON DELETE CASCADE,
  code text NOT NULL,
  label text NOT NULL,
  weight_percent numeric NOT NULL,
  school_year_id uuid REFERENCES school_years(id)
);

-- assignments
CREATE TABLE assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_section_id uuid REFERENCES class_sections(id) ON DELETE CASCADE,
  name text NOT NULL,
  date date NOT NULL,
  total_points numeric NOT NULL,
  worth_percent numeric NOT NULL CHECK (worth_percent > 0 AND worth_percent <= 100),
  term int NOT NULL CHECK (term IN (1,2,3)),
  competency_definition_id uuid REFERENCES competency_definitions(id) ON DELETE SET NULL,
  is_published_to_students boolean DEFAULT false,
  highlight_color text,
  school_year_id uuid REFERENCES school_years(id)
);

-- scores
CREATE TABLE scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid REFERENCES assignments(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  points_earned numeric,
  excuse_code text,
  school_year_id uuid REFERENCES school_years(id),
  UNIQUE(assignment_id, student_id)
);

-- attendance_sessions
CREATE TABLE attendance_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_section_id uuid REFERENCES class_sections(id) ON DELETE CASCADE,
  date date NOT NULL,
  is_submitted boolean DEFAULT false,
  submitted_at timestamptz,
  school_year_id uuid REFERENCES school_years(id),
  UNIQUE(class_section_id, date)
);

-- attendance_records
CREATE TABLE attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_session_id uuid REFERENCES attendance_sessions(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('present','late','absent')),
  detailed_reason text
);

-- report_cards
CREATE TABLE report_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  term int NOT NULL CHECK (term IN (1,2,3)),
  is_published boolean DEFAULT false,
  published_at timestamptz,
  school_year_id uuid REFERENCES school_years(id),
  UNIQUE(student_id, term, school_year_id)
);

-- report_card_entries
CREATE TABLE report_card_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  report_card_id uuid REFERENCES report_cards(id) ON DELETE CASCADE,
  class_section_id uuid REFERENCES class_sections(id) ON DELETE CASCADE,
  term_grade_editable text,
  comment_editable text
);

-- infractions
CREATE TABLE infractions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  date date NOT NULL,
  category text NOT NULL CHECK (category IN ('Behaviour','Attendance','Academic Integrity','Other')),
  note text,
  issued_by_user_id uuid REFERENCES profiles(id),
  school_year_id uuid REFERENCES school_years(id)
);

-- interview_slots
CREATE TABLE interview_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  datetime timestamptz NOT NULL,
  duration_minutes int NOT NULL DEFAULT 15,
  is_booked boolean DEFAULT false,
  zoom_link text,
  school_year_id uuid REFERENCES school_years(id)
);

-- interview_bookings
CREATE TABLE interview_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id uuid REFERENCES interview_slots(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE(slot_id)
);

-- competency_grades
CREATE TABLE competency_grades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competency_definition_id uuid REFERENCES competency_definitions(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  grade_percent numeric,
  term int NOT NULL CHECK (term IN (1,2,3)),
  school_year_id uuid REFERENCES school_years(id),
  UNIQUE(competency_definition_id, student_id, term)
);

-- student_work_attachments
CREATE TABLE student_work_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid REFERENCES assignments(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  file_path text NOT NULL,
  file_name text NOT NULL,
  file_type text NOT NULL,
  uploaded_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  UNIQUE(assignment_id, student_id)
);

-- spotlight_sessions
CREATE TABLE spotlight_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid REFERENCES profiles(id),
  student_id uuid REFERENCES profiles(id),
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  is_active boolean DEFAULT true
);

-- class_newsfeed_posts
CREATE TABLE class_newsfeed_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_section_id uuid REFERENCES class_sections(id) ON DELETE CASCADE,
  author_id uuid REFERENCES profiles(id),
  post_type text NOT NULL CHECK (post_type IN ('Announcement','Reminder','Note','Celebration')),
  body text NOT NULL,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  school_year_id uuid REFERENCES school_years(id)
);

-- teacher_notes
CREATE TABLE teacher_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  author_id uuid REFERENCES profiles(id),
  note_text text NOT NULL,
  created_at timestamptz DEFAULT now(),
  school_year_id uuid REFERENCES school_years(id)
);

-- badge_types
CREATE TABLE badge_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  emoji text NOT NULL,
  description text,
  color text,
  is_default boolean DEFAULT false
);

-- student_badges
CREATE TABLE student_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  badge_type_id uuid REFERENCES badge_types(id) ON DELETE CASCADE,
  awarded_by uuid REFERENCES profiles(id),
  note text,
  awarded_at timestamptz DEFAULT now(),
  school_year_id uuid REFERENCES school_years(id)
);

-- audit_logs
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES profiles(id),
  action_type text NOT NULL,
  entity_type text,
  entity_id uuid,
  timestamp timestamptz DEFAULT now(),
  details_json jsonb,
  school_year_id uuid REFERENCES school_years(id)
);
