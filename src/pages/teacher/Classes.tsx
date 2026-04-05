import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';

export default function TeacherClasses() {
  const { currentUser } = useAuth();
  const { state } = useData();
  const { activeYear } = useSchoolYear();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const myClasses = state.classSections.filter(
    c => c.teacher_id === currentUser.id && c.school_year_id === activeYear?.id
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">My Classes</h2>
        <span className="text-sm text-gray-500">{myClasses.length} class{myClasses.length !== 1 ? 'es' : ''}</span>
      </div>

      {myClasses.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <p className="font-medium">No classes assigned</p>
          <p className="text-sm mt-1">Contact your administrator to be assigned to classes.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myClasses.map(cls => {
            const enrolled = state.enrollments.filter(e => e.class_section_id === cls.id).length;
            const assignmentCount = state.assignments.filter(a => a.class_section_id === cls.id && a.school_year_id === activeYear?.id).length;
            const submittedToday = state.attendanceSessions.find(s => {
              const today = new Date().toISOString().split('T')[0];
              return s.class_section_id === cls.id && s.date === today && s.is_submitted;
            });

            return (
              <div
                key={cls.id}
                className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-[#1a73e8] transition-all cursor-pointer"
                onClick={() => navigate('/teacher/marks')}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="inline-block px-2 py-0.5 bg-blue-50 text-[#1a73e8] text-xs font-mono font-semibold rounded mb-2">
                      {cls.course_code}
                    </span>
                    <h3 className="font-semibold text-gray-900 text-lg leading-tight">{cls.course_name}</h3>
                  </div>
                  {submittedToday && (
                    <span className="text-green-500" title="Attendance submitted today">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </span>
                  )}
                </div>

                {cls.room && (
                  <p className="text-sm text-gray-500 mb-3">Room {cls.room}</p>
                )}

                <div className="flex items-center gap-4 text-sm text-gray-500 border-t border-gray-100 pt-3 mt-3">
                  <div className="flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    <span>{enrolled} student{enrolled !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <span>{assignmentCount} assignment{assignmentCount !== 1 ? 's' : ''}</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={e => { e.stopPropagation(); navigate('/teacher/marks'); }}
                    className="flex-1 px-3 py-1.5 text-xs font-medium text-[#1a73e8] border border-[#1a73e8] rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    Mark Logbook
                  </button>
                  <button
                    onClick={e => { e.stopPropagation(); navigate('/teacher/attendance'); }}
                    className="flex-1 px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Attendance
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
