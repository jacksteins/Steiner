import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { Button } from '../../components/UI/Button';
import { generateId } from '../../lib/utils';
import { AttendanceRecord } from '../../lib/types';

export default function TeacherAttendance() {
  const { currentUser } = useAuth();
  const { state, dispatch } = useData();
  const { activeYear } = useSchoolYear();
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState<Record<string, 'present' | 'late' | 'absent'>>({});
  const [saving, setSaving] = useState(false);

  if (!currentUser) return null;

  const myClasses = state.classSections.filter(
    c => c.teacher_id === currentUser.id && c.school_year_id === activeYear?.id
  );

  const handleSelectClass = (classId: string) => {
    setSelectedClassId(classId);
    // Load existing session if any
    const session = state.attendanceSessions.find(
      s => s.class_section_id === classId && s.date === attendanceDate
    );
    const students = state.enrollments
      .filter(e => e.class_section_id === classId)
      .map(e => e.student_id);

    if (session) {
      const existing: Record<string, 'present' | 'late' | 'absent'> = {};
      students.forEach(sid => {
        const rec = state.attendanceRecords.find(
          r => r.attendance_session_id === session.id && r.student_id === sid
        );
        existing[sid] = rec?.status || 'present';
      });
      setRecords(existing);
    } else {
      // Default all to present
      const init: Record<string, 'present' | 'late' | 'absent'> = {};
      students.forEach(sid => { init[sid] = 'present'; });
      setRecords(init);
    }
  };

  const handleSave = (submit: boolean) => {
    if (!selectedClassId) return;
    setSaving(true);

    let session = state.attendanceSessions.find(
      s => s.class_section_id === selectedClassId && s.date === attendanceDate
    );

    if (!session) {
      session = {
        id: generateId(),
        class_section_id: selectedClassId,
        date: attendanceDate,
        is_submitted: false,
        school_year_id: activeYear?.id,
      };
      dispatch({ type: 'ADD_ATTENDANCE_SESSION', payload: session });
    }

    if (submit) {
      dispatch({
        type: 'UPDATE_ATTENDANCE_SESSION',
        payload: { ...session, is_submitted: true, submitted_at: new Date().toISOString() },
      });
    }

    const newRecords: AttendanceRecord[] = Object.entries(records).map(([studentId, status]) => ({
      id: generateId(),
      attendance_session_id: session!.id,
      student_id: studentId,
      status,
    }));

    dispatch({ type: 'SET_ATTENDANCE_RECORDS', session_id: session.id, records: newRecords });
    setSaving(false);
  };

  const selectedClass = myClasses.find(c => c.id === selectedClassId);
  const students = selectedClassId
    ? state.enrollments
        .filter(e => e.class_section_id === selectedClassId)
        .map(e => state.profiles.find(p => p.id === e.student_id))
        .filter(Boolean)
    : [];

  const currentSession = selectedClassId
    ? state.attendanceSessions.find(
        s => s.class_section_id === selectedClassId && s.date === attendanceDate
      )
    : null;

  const statusColors = {
    present: 'bg-green-100 text-green-800 border-green-200',
    late: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    absent: 'bg-red-100 text-red-800 border-red-200',
  };

  return (
    <div className="space-y-6">
      {/* Date selector */}
      <div className="flex items-center gap-4">
        <label className="text-sm font-medium text-gray-700">Date:</label>
        <input
          type="date"
          value={attendanceDate}
          onChange={e => {
            setAttendanceDate(e.target.value);
            setSelectedClassId(null);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
        />
      </div>

      {!selectedClassId ? (
        <>
          <h3 className="font-semibold text-gray-900">Select a Class</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myClasses.map(cls => {
              const session = state.attendanceSessions.find(
                s => s.class_section_id === cls.id && s.date === attendanceDate
              );
              const enrolled = state.enrollments.filter(e => e.class_section_id === cls.id).length;
              return (
                <div
                  key={cls.id}
                  onClick={() => handleSelectClass(cls.id)}
                  className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm cursor-pointer hover:shadow-md hover:border-[#1a73e8] transition-all"
                >
                  <h4 className="font-semibold text-gray-900 mb-1">{cls.course_name}</h4>
                  <p className="text-sm text-gray-400 mb-3">{cls.course_code}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">{enrolled} students</span>
                    {session?.is_submitted ? (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Submitted</span>
                    ) : session ? (
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">In Progress</span>
                    ) : (
                      <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Not taken</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedClassId(null)}
                className="text-[#1a73e8] hover:underline text-sm flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </button>
              <h3 className="font-semibold text-gray-900">
                {selectedClass?.course_name} — {attendanceDate}
              </h3>
              {currentSession?.is_submitted && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Submitted</span>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => handleSave(false)} loading={saving}>
                Save Draft
              </Button>
              <Button variant="primary" size="sm" onClick={() => handleSave(true)} loading={saving} disabled={currentSession?.is_submitted}>
                Submit
              </Button>
            </div>
          </div>

          {students.length === 0 ? (
            <p className="text-gray-400 text-sm">No students enrolled.</p>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {students.map((student, idx) => {
                    if (!student) return null;
                    const status = records[student.id] || 'present';
                    return (
                      <tr key={student.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 text-gray-400">{idx + 1}</td>
                        <td className="px-6 py-3 font-medium text-gray-800">
                          {student.first_name} {student.last_name}
                        </td>
                        <td className="px-6 py-3">
                          <div className="flex gap-2">
                            {(['present', 'late', 'absent'] as const).map(s => (
                              <button
                                key={s}
                                onClick={() => setRecords(prev => ({ ...prev, [student.id]: s }))}
                                className={`px-3 py-1 rounded-lg text-xs font-medium border capitalize transition-colors ${
                                  status === s
                                    ? statusColors[s]
                                    : 'bg-white text-gray-400 border-gray-200 hover:bg-gray-50'
                                }`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
