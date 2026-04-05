import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { Button } from '../../components/UI/Button';
import { Modal } from '../../components/UI/Modal';
import { generateId } from '../../lib/utils';
import { ClassSection } from '../../lib/types';

const emptyForm = {
  course_code: '',
  course_name: '',
  teacher_id: '',
  room: '',
};

export default function AdminClasses() {
  const { state, dispatch } = useData();
  const { activeYear } = useSchoolYear();
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassSection | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [addStudentId, setAddStudentId] = useState('');

  const classes = state.classSections.filter(c => c.school_year_id === activeYear?.id);
  const teachers = state.profiles.filter(p => p.role === 'TEACHER' && p.is_active);
  const students = state.profiles.filter(p => p.role === 'STUDENT' && p.is_active);

  const openCreate = () => {
    setEditingClass(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (cls: ClassSection) => {
    setEditingClass(cls);
    setForm({
      course_code: cls.course_code,
      course_name: cls.course_name,
      teacher_id: cls.teacher_id || '',
      room: cls.room || '',
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!form.course_code || !form.course_name) return;

    if (editingClass) {
      dispatch({
        type: 'UPDATE_CLASS',
        payload: {
          ...editingClass,
          course_code: form.course_code,
          course_name: form.course_name,
          teacher_id: form.teacher_id || undefined,
          room: form.room || undefined,
        },
      });
    } else {
      dispatch({
        type: 'ADD_CLASS',
        payload: {
          id: generateId(),
          course_code: form.course_code,
          course_name: form.course_name,
          teacher_id: form.teacher_id || undefined,
          room: form.room || undefined,
          school_year_id: activeYear?.id,
          competency_enabled: false,
        },
      });
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_CLASS', id });
    if (selectedClassId === id) setSelectedClassId(null);
  };

  const handleAddStudent = () => {
    if (!selectedClassId || !addStudentId) return;
    const existing = state.enrollments.find(
      e => e.class_section_id === selectedClassId && e.student_id === addStudentId
    );
    if (!existing) {
      dispatch({
        type: 'ADD_ENROLLMENT',
        payload: {
          id: generateId(),
          class_section_id: selectedClassId,
          student_id: addStudentId,
          school_year_id: activeYear?.id,
        },
      });
    }
    setAddStudentId('');
  };

  const handleRemoveStudent = (studentId: string) => {
    if (!selectedClassId) return;
    dispatch({ type: 'REMOVE_ENROLLMENT', class_section_id: selectedClassId, student_id: studentId });
  };

  const selectedClass = classes.find(c => c.id === selectedClassId);
  const enrolledIds = selectedClassId
    ? state.enrollments.filter(e => e.class_section_id === selectedClassId).map(e => e.student_id)
    : [];
  const enrolledStudents = enrolledIds
    .map(id => students.find(s => s.id === id))
    .filter(Boolean);
  const unenrolledStudents = students.filter(s => !enrolledIds.includes(s.id));

  return (
    <div className="flex gap-6">
      {/* Classes grid */}
      <div className="flex-1 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">{classes.length} Classes in {activeYear?.label}</h3>
          <Button variant="primary" size="sm" onClick={openCreate}>+ Add Class</Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {classes.map(cls => {
            const teacher = teachers.find(t => t.id === cls.teacher_id);
            const enrolled = state.enrollments.filter(e => e.class_section_id === cls.id).length;
            const isSelected = selectedClassId === cls.id;

            return (
              <div
                key={cls.id}
                onClick={() => setSelectedClassId(isSelected ? null : cls.id)}
                className={`bg-white border rounded-xl p-5 shadow-sm cursor-pointer transition-all ${
                  isSelected ? 'border-[#1a73e8] ring-2 ring-[#1a73e8]/20' : 'border-gray-200 hover:shadow-md hover:border-[#1a73e8]'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900">{cls.course_name}</h4>
                    <p className="text-xs text-gray-400">{cls.course_code}</p>
                  </div>
                  <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => openEdit(cls)}
                      className="text-gray-400 hover:text-[#1a73e8] p-1 rounded transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(cls.id)}
                      className="text-gray-400 hover:text-red-500 p-1 rounded transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mb-2">{teacher ? `${teacher.first_name} ${teacher.last_name}` : 'No teacher'}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span>{enrolled} students</span>
                  {cls.room && <span>Room {cls.room}</span>}
                </div>
                {/* Student chips */}
                {enrolled > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {state.enrollments
                      .filter(e => e.class_section_id === cls.id)
                      .map(e => {
                        const st = students.find(s => s.id === e.student_id);
                        return st ? (
                          <span key={st.id} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                            {st.first_name} {st.last_name}
                          </span>
                        ) : null;
                      })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit panel */}
      {selectedClass && (
        <div className="w-72 bg-white border border-gray-200 rounded-xl shadow-sm p-5 space-y-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-gray-900">Manage Enrollment</h4>
            <button onClick={() => setSelectedClassId(null)} className="text-gray-400 hover:text-gray-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="text-sm text-gray-500">{selectedClass.course_name}</p>

          {/* Enrolled students */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Enrolled ({enrolledStudents.length})</p>
            {enrolledStudents.length === 0 ? (
              <p className="text-xs text-gray-400">No students enrolled.</p>
            ) : (
              <div className="space-y-1">
                {enrolledStudents.map(st => (
                  <div key={st!.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700">{st!.first_name} {st!.last_name}</span>
                    <button
                      onClick={() => handleRemoveStudent(st!.id)}
                      className="text-red-400 hover:text-red-600 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add student */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Add Student</p>
            <div className="flex gap-2">
              <select
                value={addStudentId}
                onChange={e => setAddStudentId(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
              >
                <option value="">Select student...</option>
                {unenrolledStudents.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.first_name} {s.last_name}
                  </option>
                ))}
              </select>
              <Button variant="primary" size="sm" onClick={handleAddStudent}>Add</Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingClass ? 'Edit Class' : 'Create Class'}
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>{editingClass ? 'Save' : 'Create'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Course Code</label>
            <input
              type="text"
              value={form.course_code}
              onChange={e => setForm(prev => ({ ...prev, course_code: e.target.value }))}
              placeholder="e.g. MJ-12-001"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Course Name</label>
            <input
              type="text"
              value={form.course_name}
              onChange={e => setForm(prev => ({ ...prev, course_name: e.target.value }))}
              placeholder="e.g. Mathematics"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Teacher</label>
            <select
              value={form.teacher_id}
              onChange={e => setForm(prev => ({ ...prev, teacher_id: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            >
              <option value="">No teacher assigned</option>
              {teachers.map(t => (
                <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Room (optional)</label>
            <input
              type="text"
              value={form.room}
              onChange={e => setForm(prev => ({ ...prev, room: e.target.value }))}
              placeholder="e.g. 101"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
