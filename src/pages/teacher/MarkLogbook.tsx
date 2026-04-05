import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { calculateGrade, generateId } from '../../lib/utils';
import { Button } from '../../components/UI/Button';
import { Modal } from '../../components/UI/Modal';
import { Assignment } from '../../lib/types';

export default function TeacherMarkLogbook() {
  const { currentUser } = useAuth();
  const { state, dispatch } = useData();
  const { activeYear } = useSchoolYear();
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<1 | 2 | 3>(1);
  const [showAddAssignment, setShowAddAssignment] = useState(false);
  const [editingScore, setEditingScore] = useState<{ assignmentId: string; studentId: string } | null>(null);
  const [scoreInput, setScoreInput] = useState('');

  // New assignment form
  const [newAssignment, setNewAssignment] = useState({
    name: '',
    date: new Date().toISOString().split('T')[0],
    total_points: '',
    worth_percent: '',
    is_published_to_students: false,
  });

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

  const termAssignments = selectedClassId
    ? state.assignments
        .filter(a => a.class_section_id === selectedClassId && a.term === selectedTerm && a.school_year_id === activeYear?.id)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    : [];

  const getScore = (assignmentId: string, studentId: string) => {
    return state.scores.find(s => s.assignment_id === assignmentId && s.student_id === studentId);
  };

  const handleScoreClick = (assignmentId: string, studentId: string) => {
    const score = getScore(assignmentId, studentId);
    setEditingScore({ assignmentId, studentId });
    setScoreInput(score?.points_earned?.toString() || '');
  };

  const handleScoreSave = () => {
    if (!editingScore) return;
    const assignment = state.assignments.find(a => a.id === editingScore.assignmentId);
    if (!assignment) return;

    const points = scoreInput === '' ? undefined : parseFloat(scoreInput);
    const existing = getScore(editingScore.assignmentId, editingScore.studentId);

    dispatch({
      type: 'SET_SCORE',
      payload: {
        id: existing?.id || generateId(),
        assignment_id: editingScore.assignmentId,
        student_id: editingScore.studentId,
        points_earned: points,
        school_year_id: activeYear?.id,
      },
    });
    setEditingScore(null);
  };

  const handleAddAssignment = () => {
    if (!selectedClassId || !newAssignment.name || !newAssignment.total_points || !newAssignment.worth_percent) return;

    const assignment: Assignment = {
      id: generateId(),
      class_section_id: selectedClassId,
      name: newAssignment.name,
      date: newAssignment.date,
      total_points: parseFloat(newAssignment.total_points),
      worth_percent: parseFloat(newAssignment.worth_percent),
      term: selectedTerm,
      is_published_to_students: newAssignment.is_published_to_students,
      school_year_id: activeYear?.id,
    };

    dispatch({ type: 'ADD_ASSIGNMENT', payload: assignment });
    setNewAssignment({ name: '', date: new Date().toISOString().split('T')[0], total_points: '', worth_percent: '', is_published_to_students: false });
    setShowAddAssignment(false);
  };

  const togglePublish = (assignment: Assignment) => {
    dispatch({ type: 'UPDATE_ASSIGNMENT', payload: { ...assignment, is_published_to_students: !assignment.is_published_to_students } });
  };

  if (!selectedClassId) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Select a Class</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myClasses.map(cls => {
            const enrolled = state.enrollments.filter(e => e.class_section_id === cls.id).length;
            const assignmentCount = state.assignments.filter(a => a.class_section_id === cls.id).length;
            return (
              <div
                key={cls.id}
                onClick={() => setSelectedClassId(cls.id)}
                className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm cursor-pointer hover:shadow-md hover:border-[#1a73e8] transition-all"
              >
                <h4 className="font-semibold text-gray-900 mb-1">{cls.course_name}</h4>
                <p className="text-sm text-gray-400 mb-3">{cls.course_code}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>{enrolled} students</span>
                  <span>{assignmentCount} assignments</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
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
          <h3 className="font-semibold text-gray-900">{selectedClass?.course_name} — {selectedClass?.course_code}</h3>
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
                T{t}
              </button>
            ))}
          </div>
          <Button variant="primary" size="sm" onClick={() => setShowAddAssignment(true)}>
            + Add Assignment
          </Button>
        </div>
      </div>

      {/* Gradebook table */}
      {termAssignments.length === 0 ? (
        <div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-gray-200">
          <p>No assignments in Term {selectedTerm}.</p>
          <button className="mt-2 text-[#1a73e8] text-sm hover:underline" onClick={() => setShowAddAssignment(true)}>
            Add the first assignment
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase bg-gray-50 sticky left-0 min-w-[160px]">
                  Student
                </th>
                {termAssignments.map(a => (
                  <th key={a.id} className="px-3 py-3 text-center bg-gray-50 min-w-[110px]">
                    <div className="text-xs font-semibold text-gray-700 truncate max-w-[100px]">{a.name}</div>
                    <div className="text-xs text-gray-400">/{a.total_points}</div>
                    <div className="text-xs text-gray-400">{a.worth_percent}%</div>
                    <button
                      onClick={() => togglePublish(a)}
                      className={`mt-1 text-xs px-1.5 py-0.5 rounded-full font-medium ${
                        a.is_published_to_students ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {a.is_published_to_students ? 'Pub' : 'Draft'}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {classStudents.map(student => {
                if (!student) return null;
                return (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800 sticky left-0 bg-white border-r border-gray-100">
                      {student.last_name}, {student.first_name}
                    </td>
                    {termAssignments.map(a => {
                      const score = getScore(a.id, student.id);
                      const grade = score?.points_earned != null
                        ? calculateGrade(score.points_earned, a.total_points)
                        : null;
                      const isEditing = editingScore?.assignmentId === a.id && editingScore?.studentId === student.id;

                      return (
                        <td
                          key={a.id}
                          className="px-3 py-3 text-center cursor-pointer hover:bg-blue-50 transition-colors"
                          onClick={() => handleScoreClick(a.id, student.id)}
                        >
                          {isEditing ? (
                            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                              <input
                                autoFocus
                                type="number"
                                value={scoreInput}
                                onChange={e => setScoreInput(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') handleScoreSave(); if (e.key === 'Escape') setEditingScore(null); }}
                                className="w-16 text-center border border-[#1a73e8] rounded px-1 py-0.5 text-sm focus:outline-none"
                              />
                              <button onClick={handleScoreSave} className="text-green-600 hover:text-green-800">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </button>
                            </div>
                          ) : score?.excuse_code ? (
                            <span className="text-yellow-600 font-medium text-xs">{score.excuse_code}</span>
                          ) : grade ? (
                            <div>
                              <div className="font-medium text-gray-800">{score!.points_earned}</div>
                              <div className={`text-xs ${grade.percentRounded >= 90 ? 'text-green-600' : grade.percentRounded >= 75 ? 'text-blue-600' : grade.percentRounded >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                                {grade.percentRounded}%
                              </div>
                            </div>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Assignment Modal */}
      <Modal
        isOpen={showAddAssignment}
        onClose={() => setShowAddAssignment(false)}
        title="Add Assignment"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAddAssignment(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddAssignment}>Add Assignment</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Assignment Name</label>
            <input
              type="text"
              value={newAssignment.name}
              onChange={e => setNewAssignment(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
            <input
              type="date"
              value={newAssignment.date}
              onChange={e => setNewAssignment(prev => ({ ...prev, date: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Total Points</label>
              <input
                type="number"
                value={newAssignment.total_points}
                onChange={e => setNewAssignment(prev => ({ ...prev, total_points: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Worth % of Term</label>
              <input
                type="number"
                value={newAssignment.worth_percent}
                onChange={e => setNewAssignment(prev => ({ ...prev, worth_percent: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={newAssignment.is_published_to_students}
              onChange={e => setNewAssignment(prev => ({ ...prev, is_published_to_students: e.target.checked }))}
              className="w-4 h-4 text-[#1a73e8] rounded"
            />
            <span className="text-sm text-gray-700">Publish to students immediately</span>
          </label>
        </div>
      </Modal>
    </div>
  );
}
