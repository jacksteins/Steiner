import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { Button } from '../../components/UI/Button';
import { generateId, formatDateTime } from '../../lib/utils';

export default function AdminReportCards() {
  const { state, dispatch } = useData();
  const { activeYear } = useSchoolYear();
  const [selectedTerm, setSelectedTerm] = useState<1 | 2 | 3>(1);

  const students = state.profiles.filter(p => p.role === 'STUDENT' && p.is_active);

  const getRC = (studentId: string) => {
    return state.reportCards.find(
      r => r.student_id === studentId && r.term === selectedTerm && r.school_year_id === activeYear?.id
    );
  };

  const publishAll = () => {
    students.forEach(s => {
      let rc = getRC(s.id);
      if (!rc) {
        rc = {
          id: generateId(),
          student_id: s.id,
          term: selectedTerm,
          is_published: false,
          school_year_id: activeYear?.id,
        };
        dispatch({ type: 'ADD_REPORT_CARD', payload: rc });
      }
      if (!rc.is_published) {
        dispatch({ type: 'UPDATE_REPORT_CARD', payload: { ...rc, is_published: true, published_at: new Date().toISOString() } });
      }
    });
  };

  const unpublishAll = () => {
    students.forEach(s => {
      const rc = getRC(s.id);
      if (rc?.is_published) {
        dispatch({ type: 'UPDATE_REPORT_CARD', payload: { ...rc, is_published: false, published_at: undefined } });
      }
    });
  };

  const togglePublish = (studentId: string) => {
    let rc = getRC(studentId);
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
    dispatch({
      type: 'UPDATE_REPORT_CARD',
      payload: {
        ...rc,
        is_published: !rc.is_published,
        published_at: !rc.is_published ? new Date().toISOString() : undefined,
      },
    });
  };

  const publishedCount = students.filter(s => getRC(s.id)?.is_published).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">Term:</span>
          {([1, 2, 3] as const).map(t => (
            <button
              key={t}
              onClick={() => setSelectedTerm(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedTerm === t ? 'bg-[#1a73e8] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              Term {t}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={unpublishAll}>Unpublish All</Button>
          <Button variant="primary" size="sm" onClick={publishAll}>Publish All</Button>
        </div>
      </div>

      <p className="text-sm text-gray-400">{publishedCount} of {students.length} published for Term {selectedTerm}</p>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Student</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Published</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {students.map(student => {
              const rc = getRC(student.id);
              return (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-800">{student.first_name} {student.last_name}</td>
                  <td className="px-5 py-3">
                    {rc?.is_published ? (
                      <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium">Published</span>
                    ) : (
                      <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">Draft</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-gray-400 text-xs">
                    {rc?.published_at ? formatDateTime(rc.published_at) : '—'}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Button
                      variant={rc?.is_published ? 'outline' : 'primary'}
                      size="sm"
                      onClick={() => togglePublish(student.id)}
                    >
                      {rc?.is_published ? 'Unpublish' : 'Publish'}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
