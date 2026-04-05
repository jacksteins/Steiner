import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import {
  Profile, SchoolYear, SchoolSettings, ClassSection, Enrollment,
  Assignment, Score, AttendanceSession, AttendanceRecord, ReportCard,
  ReportCardEntry, Infraction, InterviewSlot, InterviewBooking, BadgeType,
  StudentBadge, ClassNewsfeedPost, TeacherNote, AuditLog
} from '../lib/types';
import {
  profiles as seedProfiles,
  schoolYears as seedSchoolYears,
  schoolSettings as seedSettings,
  classSections as seedClasses,
  enrollments as seedEnrollments,
  assignments as seedAssignments,
  scores as seedScores,
  infractions as seedInfractions,
  attendanceSessions as seedAttendanceSessions,
  attendanceRecords as seedAttendanceRecords,
  reportCards as seedReportCards,
  reportCardEntries as seedReportCardEntries,
  interviewSlots as seedInterviewSlots,
  badgeTypes as seedBadgeTypes,
  studentBadges as seedStudentBadges,
  newsfeedPosts as seedNewsfeedPosts,
  teacherNotes as seedTeacherNotes,
  auditLogs as seedAuditLogs,
} from '../lib/seedData';
import { generateId } from '../lib/utils';

interface DataState {
  profiles: Profile[];
  schoolYears: SchoolYear[];
  schoolSettings: SchoolSettings;
  classSections: ClassSection[];
  enrollments: Enrollment[];
  assignments: Assignment[];
  scores: Score[];
  infractions: Infraction[];
  attendanceSessions: AttendanceSession[];
  attendanceRecords: AttendanceRecord[];
  reportCards: ReportCard[];
  reportCardEntries: ReportCardEntry[];
  interviewSlots: InterviewSlot[];
  interviewBookings: InterviewBooking[];
  badgeTypes: BadgeType[];
  studentBadges: StudentBadge[];
  newsfeedPosts: ClassNewsfeedPost[];
  teacherNotes: TeacherNote[];
  auditLogs: AuditLog[];
}

type DataAction =
  | { type: 'SET_SETTINGS'; payload: Partial<SchoolSettings> }
  | { type: 'ADD_PROFILE'; payload: Profile }
  | { type: 'UPDATE_PROFILE'; payload: Profile }
  | { type: 'DELETE_PROFILE'; id: string }
  | { type: 'ADD_CLASS'; payload: ClassSection }
  | { type: 'UPDATE_CLASS'; payload: ClassSection }
  | { type: 'DELETE_CLASS'; id: string }
  | { type: 'ADD_ENROLLMENT'; payload: Enrollment }
  | { type: 'REMOVE_ENROLLMENT'; class_section_id: string; student_id: string }
  | { type: 'ADD_ASSIGNMENT'; payload: Assignment }
  | { type: 'UPDATE_ASSIGNMENT'; payload: Assignment }
  | { type: 'DELETE_ASSIGNMENT'; id: string }
  | { type: 'SET_SCORE'; payload: Score }
  | { type: 'ADD_ATTENDANCE_SESSION'; payload: AttendanceSession }
  | { type: 'UPDATE_ATTENDANCE_SESSION'; payload: AttendanceSession }
  | { type: 'SET_ATTENDANCE_RECORDS'; session_id: string; records: AttendanceRecord[] }
  | { type: 'ADD_REPORT_CARD'; payload: ReportCard }
  | { type: 'UPDATE_REPORT_CARD'; payload: ReportCard }
  | { type: 'SET_REPORT_CARD_ENTRY'; payload: ReportCardEntry }
  | { type: 'ADD_INFRACTION'; payload: Infraction }
  | { type: 'DELETE_INFRACTION'; id: string }
  | { type: 'ADD_INTERVIEW_SLOT'; payload: InterviewSlot }
  | { type: 'DELETE_INTERVIEW_SLOT'; id: string }
  | { type: 'BOOK_INTERVIEW'; slot_id: string; student_id: string }
  | { type: 'CANCEL_BOOKING'; slot_id: string }
  | { type: 'ADD_BADGE'; payload: StudentBadge }
  | { type: 'ADD_NEWSFEED_POST'; payload: ClassNewsfeedPost }
  | { type: 'ADD_TEACHER_NOTE'; payload: TeacherNote }
  | { type: 'ADD_AUDIT_LOG'; payload: AuditLog }
  | { type: 'ADD_SCHOOL_YEAR'; payload: SchoolYear }
  | { type: 'UPDATE_SCHOOL_YEAR'; payload: SchoolYear }
  | { type: 'SET_ACTIVE_YEAR'; id: string };

function dataReducer(state: DataState, action: DataAction): DataState {
  switch (action.type) {
    case 'SET_SETTINGS':
      return { ...state, schoolSettings: { ...state.schoolSettings, ...action.payload } };

    case 'ADD_PROFILE':
      return { ...state, profiles: [...state.profiles, action.payload] };
    case 'UPDATE_PROFILE':
      return { ...state, profiles: state.profiles.map(p => p.id === action.payload.id ? action.payload : p) };
    case 'DELETE_PROFILE':
      return { ...state, profiles: state.profiles.filter(p => p.id !== action.id) };

    case 'ADD_CLASS':
      return { ...state, classSections: [...state.classSections, action.payload] };
    case 'UPDATE_CLASS':
      return { ...state, classSections: state.classSections.map(c => c.id === action.payload.id ? action.payload : c) };
    case 'DELETE_CLASS':
      return { ...state, classSections: state.classSections.filter(c => c.id !== action.id) };

    case 'ADD_ENROLLMENT':
      return { ...state, enrollments: [...state.enrollments, action.payload] };
    case 'REMOVE_ENROLLMENT':
      return {
        ...state,
        enrollments: state.enrollments.filter(
          e => !(e.class_section_id === action.class_section_id && e.student_id === action.student_id)
        )
      };

    case 'ADD_ASSIGNMENT':
      return { ...state, assignments: [...state.assignments, action.payload] };
    case 'UPDATE_ASSIGNMENT':
      return { ...state, assignments: state.assignments.map(a => a.id === action.payload.id ? action.payload : a) };
    case 'DELETE_ASSIGNMENT':
      return { ...state, assignments: state.assignments.filter(a => a.id !== action.id) };

    case 'SET_SCORE': {
      const existing = state.scores.findIndex(
        s => s.assignment_id === action.payload.assignment_id && s.student_id === action.payload.student_id
      );
      if (existing >= 0) {
        const newScores = [...state.scores];
        newScores[existing] = action.payload;
        return { ...state, scores: newScores };
      }
      return { ...state, scores: [...state.scores, action.payload] };
    }

    case 'ADD_ATTENDANCE_SESSION':
      return { ...state, attendanceSessions: [...state.attendanceSessions, action.payload] };
    case 'UPDATE_ATTENDANCE_SESSION':
      return { ...state, attendanceSessions: state.attendanceSessions.map(s => s.id === action.payload.id ? action.payload : s) };
    case 'SET_ATTENDANCE_RECORDS':
      return {
        ...state,
        attendanceRecords: [
          ...state.attendanceRecords.filter(r => r.attendance_session_id !== action.session_id),
          ...action.records,
        ]
      };

    case 'ADD_REPORT_CARD':
      return { ...state, reportCards: [...state.reportCards, action.payload] };
    case 'UPDATE_REPORT_CARD':
      return { ...state, reportCards: state.reportCards.map(r => r.id === action.payload.id ? action.payload : r) };
    case 'SET_REPORT_CARD_ENTRY': {
      const existing = state.reportCardEntries.findIndex(
        e => e.report_card_id === action.payload.report_card_id && e.class_section_id === action.payload.class_section_id
      );
      if (existing >= 0) {
        const newEntries = [...state.reportCardEntries];
        newEntries[existing] = action.payload;
        return { ...state, reportCardEntries: newEntries };
      }
      return { ...state, reportCardEntries: [...state.reportCardEntries, action.payload] };
    }

    case 'ADD_INFRACTION':
      return { ...state, infractions: [...state.infractions, action.payload] };
    case 'DELETE_INFRACTION':
      return { ...state, infractions: state.infractions.filter(i => i.id !== action.id) };

    case 'ADD_INTERVIEW_SLOT':
      return { ...state, interviewSlots: [...state.interviewSlots, action.payload] };
    case 'DELETE_INTERVIEW_SLOT':
      return { ...state, interviewSlots: state.interviewSlots.filter(s => s.id !== action.id) };
    case 'BOOK_INTERVIEW': {
      const booking: InterviewBooking = { id: generateId(), slot_id: action.slot_id, student_id: action.student_id };
      return {
        ...state,
        interviewSlots: state.interviewSlots.map(s => s.id === action.slot_id ? { ...s, is_booked: true } : s),
        interviewBookings: [...state.interviewBookings, booking],
      };
    }
    case 'CANCEL_BOOKING':
      return {
        ...state,
        interviewSlots: state.interviewSlots.map(s => s.id === action.slot_id ? { ...s, is_booked: false } : s),
        interviewBookings: state.interviewBookings.filter(b => b.slot_id !== action.slot_id),
      };

    case 'ADD_BADGE':
      return { ...state, studentBadges: [...state.studentBadges, action.payload] };
    case 'ADD_NEWSFEED_POST':
      return { ...state, newsfeedPosts: [...state.newsfeedPosts, action.payload] };
    case 'ADD_TEACHER_NOTE':
      return { ...state, teacherNotes: [...state.teacherNotes, action.payload] };
    case 'ADD_AUDIT_LOG':
      return { ...state, auditLogs: [...state.auditLogs, action.payload] };

    case 'ADD_SCHOOL_YEAR':
      return { ...state, schoolYears: [...state.schoolYears, action.payload] };
    case 'UPDATE_SCHOOL_YEAR':
      return { ...state, schoolYears: state.schoolYears.map(y => y.id === action.payload.id ? action.payload : y) };
    case 'SET_ACTIVE_YEAR':
      return {
        ...state,
        schoolYears: state.schoolYears.map(y => ({ ...y, is_active: y.id === action.id }))
      };

    default:
      return state;
  }
}

const initialState: DataState = {
  profiles: seedProfiles,
  schoolYears: seedSchoolYears,
  schoolSettings: seedSettings,
  classSections: seedClasses,
  enrollments: seedEnrollments,
  assignments: seedAssignments,
  scores: seedScores,
  infractions: seedInfractions,
  attendanceSessions: seedAttendanceSessions,
  attendanceRecords: seedAttendanceRecords,
  reportCards: seedReportCards,
  reportCardEntries: seedReportCardEntries,
  interviewSlots: seedInterviewSlots,
  interviewBookings: [],
  badgeTypes: seedBadgeTypes,
  studentBadges: seedStudentBadges,
  newsfeedPosts: seedNewsfeedPosts,
  teacherNotes: seedTeacherNotes,
  auditLogs: seedAuditLogs,
};

interface DataContextValue {
  state: DataState;
  dispatch: React.Dispatch<DataAction>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(dataReducer, initialState);
  return <DataContext.Provider value={{ state, dispatch }}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
