export type UserRole = 'STUDENT' | 'TEACHER' | 'ADMIN';

export interface Profile {
  id: string;
  role: UserRole;
  first_name: string;
  last_name: string;
  username: string;
  email?: string;
  password_hash: string;
  avatar_url?: string;
  is_active: boolean;
}

export interface SchoolYear {
  id: string;
  label: string;
  is_active: boolean;
}

export interface SchoolSettings {
  id: string;
  school_name?: string;
  school_address?: string;
  school_phone?: string;
  principal_name?: string;
  login_banner_message?: string;
  students_can_view_previous_years: boolean;
  pti_is_open: boolean;
  assignment_color_highlighting_enabled: boolean;
  attendance_absence_threshold: number;
  attendance_late_threshold: number;
}

export interface ClassSection {
  id: string;
  course_code: string;
  course_name: string;
  teacher_id?: string;
  room?: string;
  school_year_id?: string;
  competency_enabled: boolean;
}

export interface Enrollment {
  id: string;
  class_section_id: string;
  student_id: string;
  school_year_id?: string;
}

export interface CompetencyDefinition {
  id: string;
  class_section_id: string;
  code: string;
  label: string;
  weight_percent: number;
  school_year_id?: string;
}

export interface Assignment {
  id: string;
  class_section_id: string;
  name: string;
  date: string;
  total_points: number;
  worth_percent: number;
  term: 1 | 2 | 3;
  competency_definition_id?: string;
  is_published_to_students: boolean;
  highlight_color?: string;
  school_year_id?: string;
}

export interface Score {
  id: string;
  assignment_id: string;
  student_id: string;
  points_earned?: number;
  excuse_code?: string;
  school_year_id?: string;
}

export interface AttendanceSession {
  id: string;
  class_section_id: string;
  date: string;
  is_submitted: boolean;
  submitted_at?: string;
  school_year_id?: string;
}

export interface AttendanceRecord {
  id: string;
  attendance_session_id: string;
  student_id: string;
  status: 'present' | 'late' | 'absent';
  detailed_reason?: string;
}

export interface ReportCard {
  id: string;
  student_id: string;
  term: 1 | 2 | 3;
  is_published: boolean;
  published_at?: string;
  school_year_id?: string;
}

export interface ReportCardEntry {
  id: string;
  report_card_id: string;
  class_section_id: string;
  term_grade_editable?: string;
  comment_editable?: string;
}

export interface Infraction {
  id: string;
  student_id: string;
  date: string;
  category: 'Behaviour' | 'Attendance' | 'Academic Integrity' | 'Other';
  note?: string;
  issued_by_user_id?: string;
  school_year_id?: string;
}

export interface InterviewSlot {
  id: string;
  teacher_id: string;
  datetime: string;
  duration_minutes: number;
  is_booked: boolean;
  zoom_link?: string;
  school_year_id?: string;
}

export interface InterviewBooking {
  id: string;
  slot_id: string;
  student_id: string;
}

export interface TeacherNote {
  id: string;
  student_id: string;
  author_id?: string;
  note_text: string;
  created_at: string;
  school_year_id?: string;
}

export interface BadgeType {
  id: string;
  name: string;
  emoji: string;
  description?: string;
  color?: string;
  is_default: boolean;
}

export interface StudentBadge {
  id: string;
  student_id: string;
  badge_type_id: string;
  awarded_by?: string;
  note?: string;
  awarded_at: string;
  school_year_id?: string;
}

export interface ClassNewsfeedPost {
  id: string;
  class_section_id: string;
  author_id?: string;
  post_type: 'Announcement' | 'Reminder' | 'Note' | 'Celebration';
  body: string;
  expires_at?: string;
  created_at: string;
  school_year_id?: string;
}

export interface AuditLog {
  id: string;
  actor_user_id?: string;
  action_type: string;
  entity_type?: string;
  entity_id?: string;
  timestamp: string;
  details_json?: Record<string, unknown>;
  school_year_id?: string;
}

export interface SpotlightSession {
  id: string;
  teacher_id?: string;
  student_id?: string;
  started_at: string;
  ended_at?: string;
  is_active: boolean;
}

// Computed types
export interface GradeInfo {
  pointsEarned: number;
  totalPoints: number;
  percentRaw: number;
  percentRounded: number;
}

export interface StudentGradeRow {
  assignment: Assignment;
  score?: Score;
  grade?: GradeInfo;
}
