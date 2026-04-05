import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { calculateGrade } from '../../lib/utils';
import { GradeBadge } from '../../components/UI/Badge';

export default function StudentSpotlight() {
  const { currentUser } = useAuth();
  const { state } = useData();
  const { activeYear } = useSchoolYear();
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<1 | 2 | 3>(1);

  if (!currentUser) return null;

  const myClasses = state.classSections.filter(
    c => c.teacher_id === currentUser.id && c.school_year_id === activeYear?.id
  );
  const myClassIds = myClasses.map(c => c.id);

  // All students in my classes
  const myStudentIds = [...new Set(
    state.enrollments
      .filter(e => myClassIds.includes(e.class_section_id))
      .map(e => e.student_id)
  )];

  const myStudents = myStudentIds
    .map(id => state.profiles.find(p => p.id === id))
    .filter(Boolean)
    .sort((a, b) => (a!.last_name + a!.first_name).localeCompare(b!.last_name + b!.first_name));

  const selectedStudent = selectedStudentId ? state.profiles.find(p => p.id === selectedStudentId) : null;

  // Student's enrollments in my classes
  const studentEnrollments = selectedStudentId
    ? state.enrollments.filter(e => e.student_id === selectedStudentId && myClassIds.includes(e.class_section_id))
    : [];

  const studentInfractions = selectedStudentId
    ? state.infractions.filter(i => i.student_id === selectedStudentId && i.school_year_id === activeYear?.id)
    : [];

  const studentBadges = selectedStudentId
    ? state.studentBadges.filter(b => b.student_id === selectedStudentId && b.school_year_id === activeYear?.id)
    : [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-4">
        {/* Student list */}
        <div className="col-span-1 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <p className="text-xs font-semibold text-gray-500 uppercase">Students</p>
          </div>
          <div className="divide-y divide-gray-50">
            {myStudents.map(student => {
              if (!student) return null;
              return (
                <button
                  key={student.id}
                  onClick={() => setSelectedStudentId(student.id)}
                  className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                    selectedStudentId === student.id
                      ? 'bg-[#1a73e8] text-white'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <p className="font-medium">{student.first_name} {student.last_name}</p>
                  <p className={`text-xs ${selectedStudentId === student.id ? 'text-blue-200' : 'text-gray-400'}`}>
                    @{student.username}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Student details */}
        <div className="col-span-3">
          {!selectedStudent ? (
            <div className="text-center py-16 text-gray-400">
              <p>Select a student to view their profile.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Student header */}
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex items-center gap-4">
                <div className="w-14 h-14 bg-[#1a73e8] rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {selectedStudent.first_name[0]}{selectedStudent.last_name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">{selectedStudent.first_name} {selectedStudent.last_name}</h3>
                  <p className="text-gray-400 text-sm">@{selectedStudent.username}</p>
                  <div className="flex gap-2 mt-1">
                    {studentBadges.map(sb => {
                      const bt = state.badgeTypes.find(t => t.id === sb.badge_type_id);
                      return bt ? (
                        <span key={sb.id} className="text-sm" title={bt.name}>{bt.emoji}</span>
                      ) : null;
                    })}
                  </div>
                </div>
              </div>

              {/* Term selector */}
              <div className="flex items-center gap-2">
                {([1, 2, 3] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setSelectedTerm(t)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      selectedTerm === t ? 'bg-[#1a73e8] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    Term {t}
                  </button>
                ))}
              </div>

              {/* Grades per class */}
              <div className="space-y-3">
                {studentEnrollments.map(enr => {
                  const cls = myClasses.find(c => c.id === enr.class_section_id);
                  const assignments = state.assignments.filter(
                    a => a.class_section_id === enr.class_section_id && a.term === selectedTerm && a.is_published_to_students
                  );
                  const scores = state.scores.filter(s => s.student_id === selectedStudentId);
                  const scoreMap = new Map(scores.map(s => [s.assignment_id, s]));

                  const scored = assignments.filter(a => scoreMap.has(a.id));
                  if (scored.length === 0) return null;

                  let wPoints = 0, wMax = 0;
                  scored.forEach(a => {
                    const sc = scoreMap.get(a.id);
                    if (sc?.points_earned != null) {
                      wPoints += (sc.points_earned / a.total_points) * a.worth_percent;
                      wMax += a.worth_percent;
                    }
                  });
                  const avg = wMax > 0 ? Math.round((wPoints / wMax) * 100) : null;

                  return (
                    <div key={enr.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-semibold text-gray-900">{cls?.course_name}</p>
                          <p className="text-xs text-gray-400">{cls?.course_code}</p>
                        </div>
                        {avg !== null && <GradeBadge percent={avg} />}
                      </div>
                      <div className="space-y-1">
                        {scored.map(a => {
                          const sc = scoreMap.get(a.id);
                          const g = sc?.points_earned != null ? calculateGrade(sc.points_earned, a.total_points) : null;
                          return (
                            <div key={a.id} className="flex items-center justify-between text-sm">
                              <span className="text-gray-600">{a.name}</span>
                              <span className="text-gray-700">{sc?.points_earned}/{a.total_points} {g ? `(${g.percentRounded}%)` : ''}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Infractions */}
              {studentInfractions.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-sm font-semibold text-red-800 mb-2">
                    {studentInfractions.length} Infraction{studentInfractions.length !== 1 ? 's' : ''} This Year
                  </p>
                  {studentInfractions.map(inf => (
                    <p key={inf.id} className="text-xs text-red-700">{inf.date} — {inf.category}: {inf.note}</p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
