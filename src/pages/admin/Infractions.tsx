import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { Button } from '../../components/UI/Button';
import { Modal } from '../../components/UI/Modal';
import { Badge } from '../../components/UI/Badge';
import { generateId, formatDate } from '../../lib/utils';
import { Infraction } from '../../lib/types';
import { useAuth } from '../../contexts/AuthContext';

const CATEGORIES = ['Behaviour', 'Attendance', 'Academic Integrity', 'Other'] as const;

const categoryColor: Record<string, 'red' | 'orange' | 'yellow' | 'purple'> = {
  'Behaviour': 'red',
  'Attendance': 'orange',
  'Academic Integrity': 'purple',
  'Other': 'yellow',
};

export default function AdminInfractions() {
  const { state, dispatch } = useData();
  const { currentUser } = useAuth();
  const { activeYear } = useSchoolYear();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    student_id: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Behaviour' as typeof CATEGORIES[number],
    note: '',
  });
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const students = state.profiles.filter(p => p.role === 'STUDENT' && p.is_active);

  const infractions = state.infractions
    .filter(i => i.school_year_id === activeYear?.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleAdd = () => {
    if (!form.student_id || !form.date || !form.category) return;
    dispatch({
      type: 'ADD_INFRACTION',
      payload: {
        id: generateId(),
        student_id: form.student_id,
        date: form.date,
        category: form.category,
        note: form.note || undefined,
        issued_by_user_id: currentUser?.id,
        school_year_id: activeYear?.id,
      },
    });
    setForm({ student_id: '', date: new Date().toISOString().split('T')[0], category: 'Behaviour', note: '' });
    setShowModal(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{infractions.length} infraction{infractions.length !== 1 ? 's' : ''}</p>
        <Button variant="primary" size="sm" onClick={() => setShowModal(true)}>+ Add Infraction</Button>
      </div>

      {infractions.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No infractions recorded.</div>
      ) : (
        <div className="space-y-3">
          {infractions.map(inf => {
            const student = state.profiles.find(p => p.id === inf.student_id);
            const issuedBy = inf.issued_by_user_id ? state.profiles.find(p => p.id === inf.issued_by_user_id) : null;
            const variant = categoryColor[inf.category] || 'yellow';
            return (
              <div key={inf.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <p className="font-medium text-gray-900">{student?.first_name} {student?.last_name}</p>
                      <Badge variant={variant}>{inf.category}</Badge>
                    </div>
                    {inf.note && <p className="text-sm text-gray-600 mb-1">{inf.note}</p>}
                    <p className="text-xs text-gray-400">
                      {formatDate(inf.date)}{issuedBy ? ` — by ${issuedBy.first_name} ${issuedBy.last_name}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => setDeleteConfirm(inf.id)}
                    className="text-red-400 hover:text-red-600 ml-4"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add Infraction"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Add Infraction</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Student</label>
            <select
              value={form.student_id}
              onChange={e => setForm(prev => ({ ...prev, student_id: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            >
              <option value="">Select student...</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm(prev => ({ ...prev, date: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
            <select
              value={form.category}
              onChange={e => setForm(prev => ({ ...prev, category: e.target.value as typeof CATEGORIES[number] }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Note (optional)</label>
            <textarea
              value={form.note}
              onChange={e => setForm(prev => ({ ...prev, note: e.target.value }))}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Infraction"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => { deleteConfirm && dispatch({ type: 'DELETE_INFRACTION', id: deleteConfirm }); setDeleteConfirm(null); }}>Delete</Button>
          </>
        }
      >
        <p className="text-gray-600">Are you sure you want to delete this infraction?</p>
      </Modal>
    </div>
  );
}
