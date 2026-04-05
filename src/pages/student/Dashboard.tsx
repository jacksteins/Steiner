import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { Card, StatCard } from '../../components/UI/Card';

export default function StudentDashboard() {
  const { currentUser } = useAuth();
  const { state } = useData();
  const { activeYear } = useSchoolYear();

  if (!currentUser) return null;

  const myEnrollments = state.enrollments.filter(
    e => e.student_id === currentUser.id && e.school_year_id === activeYear?.id
  );

  const myClassIds = myEnrollments.map(e => e.class_section_id);

  // Published assignments I have scores for
  const publishedAssignments = state.assignments.filter(
    a => myClassIds.includes(a.class_section_id) && a.is_published_to_students && a.school_year_id === activeYear?.id
  );

  const myScores = state.scores.filter(s => s.student_id === currentUser.id);
  const scoreMap = new Map(myScores.map(s => [s.assignment_id, s]));

  // Recent marks (last 5)
  const scoredAssignments = publishedAssignments
    .filter(a => scoreMap.has(a.id))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Report card status
  const myReportCards = state.reportCards.filter(
    r => r.student_id === currentUser.id && r.school_year_id === activeYear?.id
  );

  const publishedRCs = myReportCards.filter(r => r.is_published).length;

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-[#1a73e8] to-blue-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">
          Welcome back, {currentUser.first_name}!
        </h2>
        <p className="text-blue-100">
          {activeYear?.label} — Here's your academic overview.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Enrolled Classes"
          value={myEnrollments.length}
          color="blue"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          }
        />
        <StatCard
          label="Assignments Scored"
          value={myScores.length}
          color="green"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
        />
        <StatCard
          label="Published Report Cards"
          value={publishedRCs}
          color="purple"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Marks */}
        <Card>
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Recent Marks</h3>
          </div>
          <div className="px-6 py-4">
            {scoredAssignments.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">No marks yet.</p>
            ) : (
              <div className="space-y-3">
                {scoredAssignments.map(a => {
                  const score = scoreMap.get(a.id);
                  const cls = state.classSections.find(c => c.id === a.class_section_id);
                  const isExcused = score?.excuse_code != null && score.excuse_code !== '';
                  return (
                    <div key={a.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{a.name}</p>
                        <p className="text-xs text-gray-500">{cls?.course_name} — Term {a.term}</p>
                      </div>
                      {/* No grade percentages on dashboard — show raw score only */}
                      <span className="text-sm font-semibold text-gray-700">
                        {isExcused ? (
                          <span className="text-xs text-gray-400 italic">{score!.excuse_code}</span>
                        ) : score?.points_earned != null ? (
                          `${score.points_earned}/${a.total_points}`
                        ) : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Report Card Status */}
        <Card>
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Report Card Status</h3>
          </div>
          <div className="px-6 py-4">
            <div className="space-y-3">
              {[1, 2, 3].map(term => {
                const rc = myReportCards.find(r => r.term === term);
                return (
                  <div key={term} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Term {term}</span>
                    {rc?.is_published ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Published
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                        Pending
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
