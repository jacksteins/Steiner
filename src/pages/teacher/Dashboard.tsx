import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { StatCard } from '../../components/UI/Card';

export default function TeacherDashboard() {
  const { currentUser } = useAuth();
  const { state } = useData();
  const { activeYear } = useSchoolYear();

  if (!currentUser) return null;

  const myClasses = state.classSections.filter(
    c => c.teacher_id === currentUser.id && c.school_year_id === activeYear?.id
  );

  const myClassIds = myClasses.map(c => c.id);

  const totalStudents = state.enrollments.filter(
    e => myClassIds.includes(e.class_section_id)
  ).length;

  // Today's attendance
  const today = new Date().toISOString().split('T')[0];
  const todaySessions = state.attendanceSessions.filter(
    s => s.date === today && myClassIds.includes(s.class_section_id)
  );
  const submittedToday = todaySessions.filter(s => s.is_submitted).length;

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-[#1a73e8] to-blue-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">
          Welcome, {currentUser.first_name}!
        </h2>
        <p className="text-blue-100">
          {activeYear?.label} — You have {myClasses.length} class{myClasses.length !== 1 ? 'es' : ''} this year.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="My Classes"
          value={myClasses.length}
          color="blue"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          }
        />
        <StatCard
          label="Total Students"
          value={totalStudents}
          color="green"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          }
        />
        <StatCard
          label="Attendance Submitted Today"
          value={`${submittedToday} / ${myClasses.length}`}
          color="yellow"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
        />
      </div>

      {/* My Classes */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">My Classes</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myClasses.map(cls => {
            const enrolled = state.enrollments.filter(e => e.class_section_id === cls.id).length;
            const submitted = state.attendanceSessions.find(
              s => s.class_section_id === cls.id && s.date === today && s.is_submitted
            );
            return (
              <div key={cls.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{cls.course_name}</h4>
                    <p className="text-sm text-gray-400">{cls.course_code}</p>
                  </div>
                  {submitted && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                      Att. Done
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <span>{enrolled} student{enrolled !== 1 ? 's' : ''}</span>
                  {cls.room && <span>Room {cls.room}</span>}
                </div>
                <div className="flex gap-2">
                  <Link
                    to="/teacher/marks"
                    className="flex-1 text-center text-xs font-medium text-[#1a73e8] bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition-colors"
                  >
                    Grades
                  </Link>
                  <Link
                    to="/teacher/attendance"
                    className="flex-1 text-center text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-lg transition-colors"
                  >
                    Attendance
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
