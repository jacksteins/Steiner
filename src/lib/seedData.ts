import { hashPassword } from './auth';
import {
  Profile, SchoolYear, SchoolSettings, ClassSection, Enrollment,
  Assignment, Score, AttendanceSession, AttendanceRecord, ReportCard,
  ReportCardEntry, Infraction, InterviewSlot, BadgeType, StudentBadge,
  ClassNewsfeedPost, TeacherNote, AuditLog
} from './types';

// IDs - fixed for reproducibility
const IDS = {
  // School years
  YEAR_2526: '11111111-0000-0000-0000-000000000001',

  // Settings
  SETTINGS: '22222222-0000-0000-0000-000000000001',

  // Users
  ADMIN: 'aaaaaaaa-0000-0000-0000-000000000001',
  JACK: 'aaaaaaaa-0000-0000-0000-000000000002',
  RUBY: 'aaaaaaaa-0000-0000-0000-000000000003',
  LIAM: 'aaaaaaaa-0000-0000-0000-000000000004',
  JORDYN: 'aaaaaaaa-0000-0000-0000-000000000005',

  // Classes
  HJ: 'cccccccc-0000-0000-0000-000000000001',
  SJ: 'cccccccc-0000-0000-0000-000000000002',
  MJ12: 'cccccccc-0000-0000-0000-000000000003',
  MJ34: 'cccccccc-0000-0000-0000-000000000004',
  MJ35: 'cccccccc-0000-0000-0000-000000000005',
  SABB: 'cccccccc-0000-0000-0000-000000000006',

  // Enrollments
  ENROLL_RUBY_MJ12: 'eeeeeeee-0000-0000-0000-000000000001',
  ENROLL_LIAM_MJ34: 'eeeeeeee-0000-0000-0000-000000000002',
  ENROLL_LIAM_SABB: 'eeeeeeee-0000-0000-0000-000000000003',
  ENROLL_JORDYN_MJ35: 'eeeeeeee-0000-0000-0000-000000000004',

  // Assignments Ruby MJ12 T1
  A_RUBY_IXL: 'aaaaaaaa-1111-0000-0000-000000000001',
  A_RUBY_TEST1: 'aaaaaaaa-1111-0000-0000-000000000002',

  // Assignments Ruby MJ12 T2
  A_RUBY_Q1: 'aaaaaaaa-2222-0000-0000-000000000001',
  A_RUBY_Q2: 'aaaaaaaa-2222-0000-0000-000000000002',
  A_RUBY_TEST2: 'aaaaaaaa-2222-0000-0000-000000000003',
  A_RUBY_Q3: 'aaaaaaaa-2222-0000-0000-000000000004',
  A_RUBY_Q4: 'aaaaaaaa-2222-0000-0000-000000000005',

  // Assignments Liam MJ34 T2
  A_LIAM_Q1: 'bbbbbbbb-2222-0000-0000-000000000001',
  A_LIAM_TEST1: 'bbbbbbbb-2222-0000-0000-000000000002',
  A_LIAM_TEST2: 'bbbbbbbb-2222-0000-0000-000000000003',
  A_LIAM_Q2: 'bbbbbbbb-2222-0000-0000-000000000004',
  A_LIAM_Q3: 'bbbbbbbb-2222-0000-0000-000000000005',

  // Assignments Liam SAB-BROS T2
  A_LSAB_Q1: 'cccccccc-2222-0000-0000-000000000001',
  A_LSAB_Q2: 'cccccccc-2222-0000-0000-000000000002',
  A_LSAB_Q3: 'cccccccc-2222-0000-0000-000000000003',
  A_LSAB_Q4: 'cccccccc-2222-0000-0000-000000000004',
  A_LSAB_TEST1: 'cccccccc-2222-0000-0000-000000000005',

  // Assignments Jordyn MJ35 T2
  A_JORDYN_Q1: 'dddddddd-2222-0000-0000-000000000001',
  A_JORDYN_TEST1: 'dddddddd-2222-0000-0000-000000000002',
  A_JORDYN_Q2: 'dddddddd-2222-0000-0000-000000000003',

  // Badges
  BADGE_STAR: 'b0000000-0000-0000-0000-000000000001',
  BADGE_IMPROVED: 'b0000000-0000-0000-0000-000000000002',
  BADGE_100: 'b0000000-0000-0000-0000-000000000003',
  BADGE_TARGET: 'b0000000-0000-0000-0000-000000000004',
  BADGE_ASSIGN: 'b0000000-0000-0000-0000-000000000005',
  BADGE_ATTEND: 'b0000000-0000-0000-0000-000000000006',
  BADGE_TEAM: 'b0000000-0000-0000-0000-000000000007',
  BADGE_ROLL: 'b0000000-0000-0000-0000-000000000008',
};

export { IDS };

export const schoolYears: SchoolYear[] = [
  { id: IDS.YEAR_2526, label: '2025-26', is_active: true },
];

export const schoolSettings: SchoolSettings = {
  id: IDS.SETTINGS,
  school_name: 'Steiner Academy',
  school_address: '123 Learning Lane, Educationville, ON A1B 2C3',
  school_phone: '(416) 555-0100',
  principal_name: 'Dr. Margaret Wells',
  login_banner_message: 'Welcome to the 2025-26 school year',
  students_can_view_previous_years: true,
  pti_is_open: false,
  assignment_color_highlighting_enabled: false,
  attendance_absence_threshold: 3,
  attendance_late_threshold: 5,
};

export const profiles: Profile[] = [
  {
    id: IDS.ADMIN,
    role: 'ADMIN',
    first_name: 'Admin',
    last_name: 'User',
    username: 'admin',
    email: 'admin@steineracademy.ca',
    password_hash: hashPassword('Steins5597$'),
    is_active: true,
  },
  {
    id: IDS.JACK,
    role: 'TEACHER',
    first_name: 'Jack',
    last_name: 'Steiner',
    username: 'jack',
    email: 'jack@steineracademy.ca',
    password_hash: hashPassword('Steins5597$'),
    is_active: true,
  },
  {
    id: IDS.RUBY,
    role: 'STUDENT',
    first_name: 'Ruby',
    last_name: 'Steiner',
    username: 'ruby',
    email: 'ruby@steineracademy.ca',
    password_hash: hashPassword('ruby2133'),
    is_active: true,
  },
  {
    id: IDS.LIAM,
    role: 'STUDENT',
    first_name: 'Liam',
    last_name: 'Steiner',
    username: 'liam',
    email: 'liam@steineracademy.ca',
    password_hash: hashPassword('liam2133'),
    is_active: true,
  },
  {
    id: IDS.JORDYN,
    role: 'STUDENT',
    first_name: 'Jordyn',
    last_name: 'Choueke',
    username: 'jordyn',
    email: 'jordyn@steineracademy.ca',
    password_hash: hashPassword('jordyn1234'),
    is_active: true,
  },
];

export const classSections: ClassSection[] = [
  { id: IDS.HJ, course_code: 'HJ-12-001', course_name: 'Hebrew', teacher_id: IDS.JACK, room: '101', school_year_id: IDS.YEAR_2526, competency_enabled: false },
  { id: IDS.SJ, course_code: 'SJ-13-001', course_name: 'Science', teacher_id: IDS.JACK, room: '102', school_year_id: IDS.YEAR_2526, competency_enabled: false },
  { id: IDS.MJ12, course_code: 'MJ-12-001', course_name: 'Mathematics', teacher_id: IDS.JACK, room: '103', school_year_id: IDS.YEAR_2526, competency_enabled: false },
  { id: IDS.MJ34, course_code: 'MJ-34-001', course_name: 'Mathematics', teacher_id: IDS.JACK, room: '103', school_year_id: IDS.YEAR_2526, competency_enabled: false },
  { id: IDS.MJ35, course_code: 'MJ-35-001', course_name: 'Mathematics', teacher_id: IDS.JACK, room: '103', school_year_id: IDS.YEAR_2526, competency_enabled: false },
  { id: IDS.SABB, course_code: 'SAB-BROS', course_name: 'SAB Bros', teacher_id: IDS.JACK, room: '104', school_year_id: IDS.YEAR_2526, competency_enabled: false },
];

export const enrollments: Enrollment[] = [
  { id: IDS.ENROLL_RUBY_MJ12, class_section_id: IDS.MJ12, student_id: IDS.RUBY, school_year_id: IDS.YEAR_2526 },
  { id: IDS.ENROLL_LIAM_MJ34, class_section_id: IDS.MJ34, student_id: IDS.LIAM, school_year_id: IDS.YEAR_2526 },
  { id: IDS.ENROLL_LIAM_SABB, class_section_id: IDS.SABB, student_id: IDS.LIAM, school_year_id: IDS.YEAR_2526 },
  { id: IDS.ENROLL_JORDYN_MJ35, class_section_id: IDS.MJ35, student_id: IDS.JORDYN, school_year_id: IDS.YEAR_2526 },
];

export const assignments: Assignment[] = [
  // Ruby - MJ-12-001 Term 1
  { id: IDS.A_RUBY_IXL, class_section_id: IDS.MJ12, name: 'IXL', date: '2024-09-20', total_points: 100, worth_percent: 10, term: 1, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_RUBY_TEST1, class_section_id: IDS.MJ12, name: 'Test #1', date: '2024-10-15', total_points: 13, worth_percent: 20, term: 1, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },

  // Ruby - MJ-12-001 Term 2
  { id: IDS.A_RUBY_Q1, class_section_id: IDS.MJ12, name: 'Q1', date: '2024-11-05', total_points: 10, worth_percent: 10, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_RUBY_Q2, class_section_id: IDS.MJ12, name: 'Q2', date: '2024-11-20', total_points: 6, worth_percent: 10, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_RUBY_TEST2, class_section_id: IDS.MJ12, name: 'Test #2', date: '2024-12-10', total_points: 27, worth_percent: 30, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_RUBY_Q3, class_section_id: IDS.MJ12, name: 'Q3', date: '2025-01-10', total_points: 6, worth_percent: 10, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_RUBY_Q4, class_section_id: IDS.MJ12, name: 'Q4', date: '2025-01-25', total_points: 48, worth_percent: 30, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },

  // Liam - MJ-34-001 Term 2
  { id: IDS.A_LIAM_Q1, class_section_id: IDS.MJ34, name: 'Q1', date: '2024-11-05', total_points: 21, worth_percent: 10, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_LIAM_TEST1, class_section_id: IDS.MJ34, name: 'Test #1', date: '2024-11-20', total_points: 20, worth_percent: 25, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_LIAM_TEST2, class_section_id: IDS.MJ34, name: 'Test #2', date: '2024-12-10', total_points: 40, worth_percent: 30, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_LIAM_Q2, class_section_id: IDS.MJ34, name: 'Q2', date: '2025-01-10', total_points: 17, worth_percent: 10, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_LIAM_Q3, class_section_id: IDS.MJ34, name: 'Q3', date: '2025-01-25', total_points: 12, worth_percent: 10, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },

  // Liam - SAB-BROS Term 2
  { id: IDS.A_LSAB_Q1, class_section_id: IDS.SABB, name: 'Q1', date: '2024-11-05', total_points: 24, worth_percent: 10, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_LSAB_Q2, class_section_id: IDS.SABB, name: 'Q2', date: '2024-11-20', total_points: 21, worth_percent: 20, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_LSAB_Q3, class_section_id: IDS.SABB, name: 'Q3', date: '2024-12-10', total_points: 24, worth_percent: 20, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_LSAB_Q4, class_section_id: IDS.SABB, name: 'Q4', date: '2025-01-10', total_points: 14, worth_percent: 15, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_LSAB_TEST1, class_section_id: IDS.SABB, name: 'Test #1', date: '2025-01-25', total_points: 33, worth_percent: 25, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },

  // Jordyn - MJ-35-001 Term 2
  { id: IDS.A_JORDYN_Q1, class_section_id: IDS.MJ35, name: 'Q1', date: '2024-11-05', total_points: 6, worth_percent: 10, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_JORDYN_TEST1, class_section_id: IDS.MJ35, name: 'Test #1', date: '2024-11-20', total_points: 27, worth_percent: 35, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
  { id: IDS.A_JORDYN_Q2, class_section_id: IDS.MJ35, name: 'Q2', date: '2024-12-10', total_points: 24, worth_percent: 20, term: 2, is_published_to_students: true, school_year_id: IDS.YEAR_2526 },
];

export const scores: Score[] = [
  // Ruby T1
  { id: 'sc-ruby-ixl', assignment_id: IDS.A_RUBY_IXL, student_id: IDS.RUBY, points_earned: 96, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-ruby-t1', assignment_id: IDS.A_RUBY_TEST1, student_id: IDS.RUBY, points_earned: 13, school_year_id: IDS.YEAR_2526 },

  // Ruby T2
  { id: 'sc-ruby-q1', assignment_id: IDS.A_RUBY_Q1, student_id: IDS.RUBY, points_earned: 10, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-ruby-q2', assignment_id: IDS.A_RUBY_Q2, student_id: IDS.RUBY, points_earned: 6, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-ruby-t2', assignment_id: IDS.A_RUBY_TEST2, student_id: IDS.RUBY, points_earned: 26, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-ruby-q3', assignment_id: IDS.A_RUBY_Q3, student_id: IDS.RUBY, points_earned: 6, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-ruby-q4', assignment_id: IDS.A_RUBY_Q4, student_id: IDS.RUBY, points_earned: 44, school_year_id: IDS.YEAR_2526 },

  // Liam MJ34
  { id: 'sc-liam-q1', assignment_id: IDS.A_LIAM_Q1, student_id: IDS.LIAM, points_earned: 20, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-liam-t1', assignment_id: IDS.A_LIAM_TEST1, student_id: IDS.LIAM, points_earned: 20, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-liam-t2', assignment_id: IDS.A_LIAM_TEST2, student_id: IDS.LIAM, points_earned: 36, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-liam-q2', assignment_id: IDS.A_LIAM_Q2, student_id: IDS.LIAM, points_earned: 15, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-liam-q3', assignment_id: IDS.A_LIAM_Q3, student_id: IDS.LIAM, points_earned: 11.5, school_year_id: IDS.YEAR_2526 },

  // Liam SAB-BROS
  { id: 'sc-lsab-q1', assignment_id: IDS.A_LSAB_Q1, student_id: IDS.LIAM, points_earned: 23, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-lsab-q2', assignment_id: IDS.A_LSAB_Q2, student_id: IDS.LIAM, points_earned: 18, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-lsab-q3', assignment_id: IDS.A_LSAB_Q3, student_id: IDS.LIAM, points_earned: 23, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-lsab-q4', assignment_id: IDS.A_LSAB_Q4, student_id: IDS.LIAM, points_earned: 14, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-lsab-t1', assignment_id: IDS.A_LSAB_TEST1, student_id: IDS.LIAM, points_earned: 30, school_year_id: IDS.YEAR_2526 },

  // Jordyn MJ35
  { id: 'sc-jordyn-q1', assignment_id: IDS.A_JORDYN_Q1, student_id: IDS.JORDYN, points_earned: 6, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-jordyn-t1', assignment_id: IDS.A_JORDYN_TEST1, student_id: IDS.JORDYN, points_earned: 23.5, school_year_id: IDS.YEAR_2526 },
  { id: 'sc-jordyn-q2', assignment_id: IDS.A_JORDYN_Q2, student_id: IDS.JORDYN, points_earned: 22, school_year_id: IDS.YEAR_2526 },
];

export const infractions: Infraction[] = [
  {
    id: 'infr-0001',
    student_id: IDS.LIAM,
    date: '2024-11-12',
    category: 'Behaviour',
    note: 'Disrupted class discussion repeatedly.',
    issued_by_user_id: IDS.JACK,
    school_year_id: IDS.YEAR_2526,
  },
  {
    id: 'infr-0002',
    student_id: IDS.RUBY,
    date: '2024-12-03',
    category: 'Attendance',
    note: 'Arrived 30 minutes late without explanation.',
    issued_by_user_id: IDS.JACK,
    school_year_id: IDS.YEAR_2526,
  },
];

export const attendanceSessions: AttendanceSession[] = [
  {
    id: 'att-sess-001',
    class_section_id: IDS.MJ12,
    date: '2025-01-15',
    is_submitted: true,
    submitted_at: '2025-01-15T09:05:00Z',
    school_year_id: IDS.YEAR_2526,
  },
  {
    id: 'att-sess-002',
    class_section_id: IDS.MJ34,
    date: '2025-01-15',
    is_submitted: true,
    submitted_at: '2025-01-15T10:05:00Z',
    school_year_id: IDS.YEAR_2526,
  },
];

export const attendanceRecords: AttendanceRecord[] = [
  { id: 'att-rec-001', attendance_session_id: 'att-sess-001', student_id: IDS.RUBY, status: 'present' },
  { id: 'att-rec-002', attendance_session_id: 'att-sess-002', student_id: IDS.LIAM, status: 'late', detailed_reason: 'Bus delay' },
];

export const reportCards: ReportCard[] = [
  { id: 'rc-ruby-t1', student_id: IDS.RUBY, term: 1, is_published: true, published_at: '2024-11-01T12:00:00Z', school_year_id: IDS.YEAR_2526 },
  { id: 'rc-ruby-t2', student_id: IDS.RUBY, term: 2, is_published: true, published_at: '2025-02-01T12:00:00Z', school_year_id: IDS.YEAR_2526 },
  { id: 'rc-liam-t1', student_id: IDS.LIAM, term: 1, is_published: false, school_year_id: IDS.YEAR_2526 },
  { id: 'rc-jordyn-t1', student_id: IDS.JORDYN, term: 1, is_published: false, school_year_id: IDS.YEAR_2526 },
];

export const reportCardEntries: ReportCardEntry[] = [
  { id: 'rce-ruby-t1-math', report_card_id: 'rc-ruby-t1', class_section_id: IDS.MJ12, term_grade_editable: '97%', comment_editable: 'Excellent work this term. Ruby demonstrates strong mathematical reasoning.' },
  { id: 'rce-ruby-t2-math', report_card_id: 'rc-ruby-t2', class_section_id: IDS.MJ12, term_grade_editable: '94%', comment_editable: 'Continues to excel. Keep up the outstanding effort!' },
];

export const interviewSlots: InterviewSlot[] = [
  { id: 'slot-001', teacher_id: IDS.JACK, datetime: '2025-02-10T09:00:00Z', duration_minutes: 15, is_booked: false, zoom_link: 'https://zoom.us/j/example', school_year_id: IDS.YEAR_2526 },
  { id: 'slot-002', teacher_id: IDS.JACK, datetime: '2025-02-10T09:15:00Z', duration_minutes: 15, is_booked: true, zoom_link: 'https://zoom.us/j/example', school_year_id: IDS.YEAR_2526 },
  { id: 'slot-003', teacher_id: IDS.JACK, datetime: '2025-02-10T09:30:00Z', duration_minutes: 15, is_booked: false, zoom_link: 'https://zoom.us/j/example', school_year_id: IDS.YEAR_2526 },
];

export const badgeTypes: BadgeType[] = [
  { id: IDS.BADGE_STAR, name: 'Star Student', emoji: '🌟', description: 'Awarded for exceptional performance', color: '#f59e0b', is_default: true },
  { id: IDS.BADGE_IMPROVED, name: 'Most Improved', emoji: '📈', description: 'Awarded for outstanding improvement', color: '#10b981', is_default: true },
  { id: IDS.BADGE_100, name: '100% Club', emoji: '💯', description: 'Awarded for achieving 100%', color: '#ef4444', is_default: true },
  { id: IDS.BADGE_TARGET, name: 'On Target', emoji: '🎯', description: 'Awarded for hitting all targets', color: '#3b82f6', is_default: true },
  { id: IDS.BADGE_ASSIGN, name: 'Assignment Master', emoji: '📚', description: 'Awarded for completing all assignments', color: '#8b5cf6', is_default: true },
  { id: IDS.BADGE_ATTEND, name: 'Perfect Attendance', emoji: '✅', description: 'Awarded for perfect attendance', color: '#06b6d4', is_default: true },
  { id: IDS.BADGE_TEAM, name: 'Team Player', emoji: '🤝', description: 'Awarded for great teamwork', color: '#f97316', is_default: true },
  { id: IDS.BADGE_ROLL, name: 'On a Roll', emoji: '🔥', description: 'Awarded for consistent performance', color: '#dc2626', is_default: true },
];

export const studentBadges: StudentBadge[] = [
  { id: 'badge-ruby-star', student_id: IDS.RUBY, badge_type_id: IDS.BADGE_STAR, awarded_by: IDS.JACK, note: 'Top of class in Mathematics!', awarded_at: '2025-11-15T10:00:00Z', school_year_id: IDS.YEAR_2526 },
  { id: 'badge-liam-improved', student_id: IDS.LIAM, badge_type_id: IDS.BADGE_IMPROVED, awarded_by: IDS.JACK, note: 'Great improvement this term.', awarded_at: '2025-12-01T10:00:00Z', school_year_id: IDS.YEAR_2526 },
];

export const newsfeedPosts: ClassNewsfeedPost[] = [
  {
    id: 'post-001',
    class_section_id: IDS.MJ12,
    author_id: IDS.JACK,
    post_type: 'Announcement',
    body: 'Term 2 test dates have been posted. Please review your notes!',
    created_at: '2025-01-20T09:00:00Z',
    school_year_id: IDS.YEAR_2526,
  },
  {
    id: 'post-002',
    class_section_id: IDS.MJ34,
    author_id: IDS.JACK,
    post_type: 'Reminder',
    body: 'Q3 quiz is next Friday. Study chapters 5-7.',
    created_at: '2025-01-18T09:00:00Z',
    school_year_id: IDS.YEAR_2526,
  },
];

export const teacherNotes: TeacherNote[] = [
  {
    id: 'note-001',
    student_id: IDS.RUBY,
    author_id: IDS.JACK,
    note_text: 'Ruby is performing exceptionally. Consider recommending advanced coursework next year.',
    created_at: '2025-01-10T14:00:00Z',
    school_year_id: IDS.YEAR_2526,
  },
];

export const auditLogs: AuditLog[] = [
  {
    id: 'audit-001',
    actor_user_id: IDS.ADMIN,
    action_type: 'USER_CREATED',
    entity_type: 'profiles',
    entity_id: IDS.RUBY,
    timestamp: '2024-09-01T08:00:00Z',
    details_json: { username: 'ruby' },
    school_year_id: IDS.YEAR_2526,
  },
  {
    id: 'audit-002',
    actor_user_id: IDS.ADMIN,
    action_type: 'CLASS_CREATED',
    entity_type: 'class_sections',
    entity_id: IDS.MJ12,
    timestamp: '2024-09-01T08:30:00Z',
    details_json: { course_code: 'MJ-12-001' },
    school_year_id: IDS.YEAR_2526,
  },
];
