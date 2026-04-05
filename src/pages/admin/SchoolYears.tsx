import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Button } from '../../components/UI/Button';
import { Modal } from '../../components/UI/Modal';
import { generateId } from '../../lib/utils';

export default function AdminSchoolYears() {
  const { state, dispatch } = useData();
  const [showModal, setShowModal] = useState(false);
  const [label, setLabel] = useState('');

  const handleAdd = () => {
    if (!label.trim()) return;
    dispatch({
      type: 'ADD_SCHOOL_YEAR',
      payload: { id: generateId(), label: label.trim(), is_active: false },
    });
    setLabel('');
    setShowModal(false);
  };

  const handleSetActive = (id: string) => {
    dispatch({ type: 'SET_ACTIVE_YEAR', id });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">{state.schoolYears.length} School Year{state.schoolYears.length !== 1 ? 's' : ''}</h3>
        <Button variant="primary" size="sm" onClick={() => setShowModal(true)}>+ Add Year</Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Label</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {state.schoolYears.map(year => (
              <tr key={year.id} className="hover:bg-gray-50">
                <td className="px-5 py-3 font-medium text-gray-800">{year.label}</td>
                <td className="px-5 py-3">
                  {year.is_active ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium">Active</span>
                  ) : (
                    <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">Inactive</span>
                  )}
                </td>
                <td className="px-5 py-3 text-right">
                  {!year.is_active && (
                    <Button variant="outline" size="sm" onClick={() => handleSetActive(year.id)}>
                      Set Active
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add School Year"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Add Year</Button>
          </>
        }
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Year Label</label>
          <input
            type="text"
            value={label}
            onChange={e => setLabel(e.target.value)}
            placeholder="e.g. 2025-2026"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
          />
        </div>
      </Modal>
    </div>
  );
}
