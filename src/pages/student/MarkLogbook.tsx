import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { calculateGrade } from '../../lib/utils';
import { GradeBadge } from '../../components/UI/Badge';

export default function StudentMarkLogbook() {
  const { currentUser } = useAuth();
  const { state } = useData();
  const { activeYear } = useSchoolYear();
  const [selectedTerm, setSelectedTerm] = useState<1 | 2 | 3>(1);

  if (!currentUser) return null;

  const myEnrollments = state.enrollments.filter(
    e => e.student_id === currentUser.id && e.school_year_id === activeYear?.id
  );
  const myClassIds = myEnrollments.map(e => e.class_section_id);

  const myScores = state.scores.filter(s => s.student_id === currentUser.id);
  const scoreMap = new Map(myScores.map(s => [s.assignment_id, s]));

  // For each class, get published assignments in the selected term where student has a score
  const classData = myClassIds
    .map(classId => {
      const cls = state.classSections.find(c => c.id === classId);
      const termAssignments = state.assignments
        .filter(a =>
          a.class_section_id === classId &&
          a.term === selectedTerm &&
          a.is_published_to_students &&
          a.school_year_id === activeYear?.id &&
          scoreMap.has(a.id)
        )
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      return { cls, assignments: termAssignments };
    })
    .filter(({ assignments }) => assignments.length > 0);

  return (
    <div className="space-y-6">
      {/* Term selector */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-700">Term:</span>
        {([1, 2, 3] as const).map(t => (
          <button
            key={t}
            onClick={() => setSelectedTerm(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedTerm === t
                ? 'bg-[#1a73e8] text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Term {t}
          </button>
        ))}
      </div>

      {classData.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="font-medium">No marks for Term {selectedTerm}</p>
          <p className="text-sm mt-1">Marks will appear here once published by your teacher.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {classData.map(({ cls, assignments }) => {
            // Calculate term grade
            let totalWeightedPoints = 0;
            let totalWeightedMax = 0;
            assignments.forEach(a => {
              const score = scoreMap.get(a.id);
              if (score?.points_earned != null) {
                const pct = (score.points_earned / a.total_points) * 100;
                totalWeightedPoints += pct * a.worth_percent;
                totalWeightedMax += a.worth_percent * 100;
              }
            });
            const termAvg = totalWeightedMax > 0
              ? Math.round((totalWeightedPoints / totalWeightedMax) * 100)
              : null;

            return (
              <div key={cls?.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                {/* Class header */}
                <div className="bg-[#1a73e8] px-6 py-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold text-lg">{cls?.course_name}</h3>
                    <p className="text-blue-200 text-sm">{cls?.course_code}</p>
                  </div>
                  {termAvg !== null && (
                    <div className="text-right">
                      <p className="text-blue-200 text-xs">Term {selectedTerm} Average</p>
                      <p className="text-white text-2xl font-bold">{termAvg}%</p>
                    </div>
                  )}
                </div>

                {/* Assignments table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Assignment</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Score</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Grade</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Worth</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {assignments.map(a => {
                        const score = scoreMap.get(a.id);
                        const grade = score?.points_earned != null
                          ? calculateGrade(score.points_earned, a.total_points)
                          : null;
                        return (
                          <tr key={a.id} className="hover:bg-gray-50">
                            <td className="px-6 py-3 font-medium text-gray-800">{a.name}</td>
                            <td className="px-6 py-3 text-gray-500">
                              {new Date(a.date).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}
                            </td>
                            <td className="px-6 py-3 text-right text-gray-700">
                              {score?.excuse_code ? (
                                <span className="text-yellow-600 font-medium">{score.excuse_code}</span>
                              ) : score?.points_earned != null ? (
                                `${score.points_earned} / ${a.total_points}`
                              ) : '—'}
                            </td>
                            <td className="px-6 py-3 text-right">
                              {grade ? <GradeBadge percent={grade.percentRounded} /> : '—'}
                            </td>
                            <td className="px-6 py-3 text-right text-gray-500">{a.worth_percent}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
