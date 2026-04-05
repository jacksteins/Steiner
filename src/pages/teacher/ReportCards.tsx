import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { Button } from '../../components/UI/Button';
import { generateId } from '../../lib/utils';

export default function TeacherReportCards() {
  const { currentUser } = useAuth();
  const { state, dispatch } = useData();
  const { activeYear } = useSchoolYear();
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<1 | 2 | 3>(1);

  if (!currentUser) return null;

  const myClasses = state.classSections.filter(
    c => c.teacher_id === currentUser.id && c.school_year_id === activeYear?.id
  );

  const selectedClass = myClasses.find(c => c.id === selectedClassId);

  const classStudents = selectedClassId
    ? state.enrollments
        .filter(e => e.class_section_id === selectedClassId)
        .map(e => state.profiles.find(p => p.id === e.student_id))
        .filter(Boolean)
        .sort((a, b) => (a!.last_name + a!.first_name).localeCompare(b!.last_name + b!.first_name))
    : [];

  const getOrCreateReportCard = (studentId: string) => {
    let rc = state.reportCards.find(
      r => r.student_id === studentId && r.term === selectedTerm && r.school_year_id === activeYear?.id
    );
    if (!rc) {
      rc = {
        id: generateId(),
        student_id: studentId,
        term: selectedTerm,
        is_published: false,
        school_year_id: activeYear?.id,
      };
      dispatch({ type: 'ADD_REPORT_CARD', payload: rc });
    }
    return rc;
  };

  const getEntry = (studentId: string) => {
    const rc = state.reportCards.find(
      r => r.student_id === studentId && r.term === selectedTerm && r.school_year_id === activeYear?.id
    );
    if (!rc || !selectedClassId) return null;
    return state.reportCardEntries.find(
      e => e.report_card_id === rc.id && e.class_section_id === selectedClassId
    );
  };

  const updateEntry = (studentId: string, field: 'term_grade_editable' | 'comment_editable', value: string) => {
    if (!selectedClassId) return;
    const rc = getOrCreateReportCard(studentId);
    const existing = state.reportCardEntries.find(
      e => e.report_card_id === rc.id && e.class_section_id === selectedClassId
    );
    dispatch({
      type: 'SET_REPORT_CARD_ENTRY',
      payload: {
        id: existing?.id || generateId(),
        report_card_id: rc.id,
        class_section_id: selectedClassId,
        term_grade_editable: existing?.term_grade_editable || '',
        comment_editable: existing?.comment_editable || '',
        [field]: value,
      },
    });
  };

  const publishAll = () => {
    classStudents.forEach(student => {
      if (!student) return;
      const rc = state.reportCards.find(
        r => r.student_id === student.id && r.term === selectedTerm && r.school_year_id === activeYear?.id
      );
      if (rc && !rc.is_published) {
        dispatch({ type: 'UPDATE_REPORT_CARD', payload: { ...rc, is_published: true, published_at: new Date().toISOString() } });
      }
    });
  };

  if (!selectedClassId) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Select a Class</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myClasses.map(cls => (
            <div
              key={cls.id}
              onClick={() => setSelectedClassId(cls.id)}
              className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm cursor-pointer hover:shadow-md hover:border-[#1a73e8] transition-all"
            >
              <h4 className="font-semibold text-gray-900 mb-1">{cls.course_name}</h4>
              <p className="text-sm text-gray-400">{cls.course_code}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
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
          <h3 className="font-semibold text-gray-900">{selectedClass?.course_name} — Report Cards</h3>
        </div>
        <div className="flex items-center gap-3">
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
          <Button variant="primary" size="sm" onClick={publishAll}>
            Publish All
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {classStudents.map(student => {
          if (!student) return null;
          const entry = getEntry(student.id);
          const rc = state.reportCards.find(
            r => r.student_id === student.id && r.term === selectedTerm && r.school_year_id === activeYear?.id
          );

          return (
            <div key={student.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-semibold text-gray-900">{student.first_name} {student.last_name}</p>
                  <p className="text-sm text-gray-400">@{student.username}</p>
                </div>
                {rc?.is_published ? (
                  <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium">Published</span>
                ) : (
                  <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">Draft</span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Term Grade</label>
                  <input
                    type="text"
                    value={entry?.term_grade_editable || ''}
                    onChange={e => updateEntry(student.id, 'term_grade_editable', e.target.value)}
                    placeholder="e.g. 95%"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Teacher Comment</label>
                  <input
                    type="text"
                    value={entry?.comment_editable || ''}
                    onChange={e => updateEntry(student.id, 'comment_editable', e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
