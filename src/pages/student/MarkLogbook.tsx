import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';

// Students NEVER see: running averages, current grades, worthPercent, unpublished assignments
export default function StudentMarkLogbook() {
  const { currentUser } = useAuth();
  const { state } = useData();
  const { activeYear } = useSchoolYear();
  const [searchParams] = useSearchParams();

  const termParam = parseInt(searchParams.get('term') || '1') as 1 | 2 | 3;
  const [selectedTerm, setSelectedTerm] = useState<1 | 2 | 3>(
    [1, 2, 3].includes(termParam) ? termParam : 1
  );

  if (!currentUser) return null;

  const myEnrollments = state.enrollments.filter(
    e => e.student_id === currentUser.id && e.school_year_id === activeYear?.id
  );
  const myClassIds = myEnrollments.map(e => e.class_section_id);

  const myScores = state.scores.filter(s => s.student_id === currentUser.id);
  const scoreMap = new Map(myScores.map(s => [s.assignment_id, s]));

  // Subject order: sorted by the date of the first published assignment ever for that class (ascending)
  // This order is permanent for the school year across all terms
  const classOrderMap = new Map<string, string>(); // classId -> earliest published assignment date
  myClassIds.forEach(classId => {
    const allPublished = state.assignments
      .filter(a =>
        a.class_section_id === classId &&
        a.is_published_to_students &&
        a.school_year_id === activeYear?.id &&
        scoreMap.has(a.id)
      )
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    if (allPublished.length > 0) {
      classOrderMap.set(classId, allPublished[0].date);
    }
  });

  const sortedClassIds = [...myClassIds].sort((a, b) => {
    const dateA = classOrderMap.get(a) || '9999';
    const dateB = classOrderMap.get(b) || '9999';
    return dateA.localeCompare(dateB);
  });

  // For each class: get published assignments in selected term where student has a score
  // INNER JOIN: only show if BOTH published AND score exists
  const classData = sortedClassIds
    .map(classId => {
      const cls = state.classSections.find(c => c.id === classId);
      const teacher = cls ? state.profiles.find(p => p.id === cls.teacher_id) : null;

      const termAssignments = state.assignments
        .filter(a =>
          a.class_section_id === classId &&
          a.term === selectedTerm &&
          a.is_published_to_students &&
          a.school_year_id === activeYear?.id &&
          scoreMap.has(a.id)
        )
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // newest first

      return { cls, teacher, assignments: termAssignments };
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
          {classData.map(({ cls, teacher, assignments }) => (
            <div key={cls?.id} className="overflow-hidden">
              {/* Class header banner — full width, no rounded corners, #4a90d9 */}
              <div
                className="flex items-center justify-between px-6 py-4"
                style={{ backgroundColor: '#4a90d9' }}
              >
                <div>
                  <span className="text-white font-bold text-base">{cls?.course_code}</span>
                  <span className="text-white font-bold text-base"> — {cls?.course_name}</span>
                </div>
                {teacher && (
                  <div className="text-white text-sm font-medium">
                    Teacher : {teacher.last_name}
                  </div>
                )}
              </div>

              {/* Assignments table — flat, no card shadow */}
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-300 bg-white">
                    <th
                      className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600"
                      style={{ width: '18%' }}
                    >
                      Date
                    </th>
                    <th
                      className="px-4 py-2.5 text-left text-xs font-semibold text-gray-600"
                      style={{ width: '46%' }}
                    >
                      Name
                    </th>
                    <th
                      className="px-4 py-2.5 text-right text-xs font-semibold text-gray-600"
                      style={{ width: '18%' }}
                    >
                      Mark
                    </th>
                    <th
                      className="px-4 py-2.5 text-right text-xs font-semibold text-gray-600"
                      style={{ width: '18%' }}
                    >
                      Mark (%)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((a, i) => {
                    const score = scoreMap.get(a.id);
                    const isExcused = score?.excuse_code != null && score.excuse_code !== '';
                    const percentRounded =
                      !isExcused && score?.points_earned != null
                        ? Math.round((score.points_earned / a.total_points) * 100)
                        : null;

                    // Zebra striping: even rows #f5f5f5, odd rows white
                    const rowBg = i % 2 === 0 ? '#ffffff' : '#f5f5f5';
                    // Highlight color if enabled
                    const highlightBg = a.highlight_color && state.schoolSettings.assignment_color_highlighting_enabled
                      ? getHighlightBg(a.highlight_color)
                      : null;

                    return (
                      <tr key={a.id} style={{ backgroundColor: highlightBg || rowBg }}>
                        <td className="px-4 py-2.5 text-gray-600 text-sm">
                          {formatDate(a.date)}
                        </td>
                        <td className="px-4 py-2.5 text-gray-800 text-sm font-medium">
                          {a.name}
                        </td>
                        <td className="px-4 py-2.5 text-right text-sm">
                          {isExcused ? (
                            <span className="text-gray-400 italic">{score!.excuse_code}</span>
                          ) : score?.points_earned != null ? (
                            <span className="text-gray-800">{score.points_earned}/{a.total_points}</span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right text-sm">
                          {/* Excused: Mark(%) column completely empty */}
                          {!isExcused && percentRounded !== null ? (
                            <span className="text-gray-800">{percentRounded}%</span>
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getHighlightBg(color: string): string {
  const map: Record<string, string> = {
    pink: '#fce7f3',
    red: '#fee2e2',
    orange: '#ffedd5',
    yellow: '#fef9c3',
    green: '#dcfce7',
    blue: '#dbeafe',
    purple: '#ede9fe',
    'light-blue': '#e0f2fe',
    mint: '#d1fae5',
    peach: '#fef3c7',
    lavender: '#f3e8ff',
  };
  return map[color] || '#ffffff';
}
