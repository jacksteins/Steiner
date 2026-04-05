import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { formatDateTime } from '../../lib/utils';

export default function StudentReportCard() {
  const { currentUser } = useAuth();
  const { state } = useData();
  const { activeYear } = useSchoolYear();
  const [selectedTerm, setSelectedTerm] = useState<1 | 2 | 3>(1);

  if (!currentUser) return null;

  const publishedRCs = state.reportCards.filter(
    r => r.student_id === currentUser.id && r.is_published && r.school_year_id === activeYear?.id
  );

  const selectedRC = publishedRCs.find(r => r.term === selectedTerm);
  const entries = selectedRC
    ? state.reportCardEntries.filter(e => e.report_card_id === selectedRC.id)
    : [];

  // Sort entries alphabetically by course name
  const sortedEntries = [...entries].sort((a, b) => {
    const clsA = state.classSections.find(c => c.id === a.class_section_id)?.course_name || '';
    const clsB = state.classSections.find(c => c.id === b.class_section_id)?.course_name || '';
    return clsA.localeCompare(clsB);
  });

  const availableTerms = publishedRCs.map(r => r.term);

  return (
    <div className="space-y-6">
      {/* Term selector */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-700">Term:</span>
        {([1, 2, 3] as const).map(t => (
          <button
            key={t}
            onClick={() => setSelectedTerm(t)}
            disabled={!availableTerms.includes(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              selectedTerm === t
                ? 'bg-[#1a73e8] text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Term {t}
          </button>
        ))}
      </div>

      {!selectedRC ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="font-medium">Term {selectedTerm} report card not published yet</p>
          <p className="text-sm mt-1">Your teacher will publish it when ready.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">
                Term {selectedTerm} Report Card
              </h3>
              {selectedRC.published_at && (
                <p className="text-sm text-gray-400 mt-0.5">
                  Published {formatDateTime(selectedRC.published_at)}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-3 py-1 rounded-full">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Published
              </span>
            </div>
          </div>

          {sortedEntries.length === 0 ? (
            <p className="px-6 py-8 text-center text-gray-400 text-sm">No entries on this report card.</p>
          ) : (
            <div className="divide-y divide-gray-50">
              {sortedEntries.map(entry => {
                const cls = state.classSections.find(c => c.id === entry.class_section_id);
                return (
                  <div key={entry.id} className="px-6 py-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{cls?.course_name}</p>
                        <p className="text-sm text-gray-400">{cls?.course_code}</p>
                        {entry.comment_editable && (
                          <p className="text-sm text-gray-600 mt-2 italic">"{entry.comment_editable}"</p>
                        )}
                      </div>
                      {entry.term_grade_editable && (
                        <div className="text-right flex-shrink-0">
                          <p className="text-xs text-gray-400 mb-1">Term Grade</p>
                          <span className="text-2xl font-bold text-[#1a73e8]">{entry.term_grade_editable}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
