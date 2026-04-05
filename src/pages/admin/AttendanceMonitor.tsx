import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';

export default function AdminAttendanceMonitor() {
  const { state } = useData();
  const { activeYear } = useSchoolYear();
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

  const classes = state.classSections.filter(c => c.school_year_id === activeYear?.id);

  const sessionsOnDate = state.attendanceSessions.filter(
    s => s.date === filterDate && s.school_year_id === activeYear?.id
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-gray-700">Date:</label>
        <input
          type="date"
          value={filterDate}
          onChange={e => setFilterDate(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {classes.map(cls => {
          const session = sessionsOnDate.find(s => s.class_section_id === cls.id);
          const teacher = state.profiles.find(p => p.id === cls.teacher_id);
          const enrolled = state.enrollments.filter(e => e.class_section_id === cls.id).length;

          let presentCount = 0, lateCount = 0, absentCount = 0;
          if (session) {
            const records = state.attendanceRecords.filter(r => r.attendance_session_id === session.id);
            presentCount = records.filter(r => r.status === 'present').length;
            lateCount = records.filter(r => r.status === 'late').length;
            absentCount = records.filter(r => r.status === 'absent').length;
          }

          return (
            <div key={cls.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900">{cls.course_name}</h4>
                  <p className="text-xs text-gray-400">{cls.course_code}</p>
                  <p className="text-xs text-gray-400">{teacher?.first_name} {teacher?.last_name}</p>
                </div>
                {session?.is_submitted ? (
                  <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium">Submitted</span>
                ) : session ? (
                  <span className="text-xs bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-full font-medium">Draft</span>
                ) : (
                  <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">Not taken</span>
                )}
              </div>

              {session ? (
                <div className="flex gap-3 text-sm">
                  <span className="text-green-700 font-medium">{presentCount} present</span>
                  <span className="text-yellow-700 font-medium">{lateCount} late</span>
                  <span className="text-red-700 font-medium">{absentCount} absent</span>
                </div>
              ) : (
                <p className="text-sm text-gray-400">{enrolled} enrolled students</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Absence alerts */}
      {(() => {
        const threshold = state.schoolSettings.attendance_absence_threshold;
        const students = state.profiles.filter(p => p.role === 'STUDENT' && p.is_active);
        const alerts: Array<{ student: typeof students[0]; count: number }> = [];

        students.forEach(student => {
          const allRecords = state.attendanceRecords.filter(r => r.student_id === student.id && r.status === 'absent');
          if (allRecords.length >= threshold) {
            alerts.push({ student, count: allRecords.length });
          }
        });

        if (alerts.length === 0) return null;

        return (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5">
            <h4 className="font-semibold text-red-900 mb-3">
              Absence Alerts (threshold: {threshold} absences)
            </h4>
            <div className="space-y-2">
              {alerts.map(({ student, count }) => (
                <div key={student.id} className="flex items-center justify-between text-sm">
                  <span className="text-red-800">{student.first_name} {student.last_name}</span>
                  <span className="font-medium text-red-900">{count} absences</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
