import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { Button } from '../../components/UI/Button';
import { Modal } from '../../components/UI/Modal';
import { generateId, formatDateTime } from '../../lib/utils';

export default function TeacherInterviews() {
  const { currentUser } = useAuth();
  const { state, dispatch } = useData();
  const { activeYear } = useSchoolYear();
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [newSlot, setNewSlot] = useState({
    datetime: '',
    duration_minutes: '15',
    zoom_link: '',
  });

  if (!currentUser) return null;

  const mySlots = state.interviewSlots.filter(
    s => s.teacher_id === currentUser.id && s.school_year_id === activeYear?.id
  ).sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());

  const handleAddSlot = () => {
    if (!newSlot.datetime) return;
    dispatch({
      type: 'ADD_INTERVIEW_SLOT',
      payload: {
        id: generateId(),
        teacher_id: currentUser.id,
        datetime: new Date(newSlot.datetime).toISOString(),
        duration_minutes: parseInt(newSlot.duration_minutes) || 15,
        is_booked: false,
        zoom_link: newSlot.zoom_link || undefined,
        school_year_id: activeYear?.id,
      },
    });
    setNewSlot({ datetime: '', duration_minutes: '15', zoom_link: '' });
    setShowAddSlot(false);
  };

  const handleDelete = (slotId: string) => {
    dispatch({ type: 'DELETE_INTERVIEW_SLOT', id: slotId });
  };

  const ptiOpen = state.schoolSettings.pti_is_open;

  return (
    <div className="space-y-6">
      {!ptiOpen && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
          PTI booking is currently closed for students. You can still manage your slots here.
        </div>
      )}

      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">My Interview Slots</h3>
        <Button variant="primary" size="sm" onClick={() => setShowAddSlot(true)}>
          + Add Slot
        </Button>
      </div>

      {mySlots.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p>No slots added yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {mySlots.map(slot => {
            const booking = state.interviewBookings.find(b => b.slot_id === slot.id);
            const bookedStudent = booking ? state.profiles.find(p => p.id === booking.student_id) : null;
            return (
              <div key={slot.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{formatDateTime(slot.datetime)}</p>
                    <p className="text-sm text-gray-500">{slot.duration_minutes} minutes</p>
                    {slot.zoom_link && (
                      <a href={slot.zoom_link} className="text-xs text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
                        {slot.zoom_link}
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {slot.is_booked ? (
                      <div className="text-right">
                        <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium">Booked</span>
                        {bookedStudent && (
                          <p className="text-xs text-gray-500 mt-1">{bookedStudent.first_name} {bookedStudent.last_name}</p>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">Available</span>
                    )}
                    {!slot.is_booked && (
                      <button
                        onClick={() => handleDelete(slot.id)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={showAddSlot}
        onClose={() => setShowAddSlot(false)}
        title="Add Interview Slot"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowAddSlot(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddSlot}>Add Slot</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date & Time</label>
            <input
              type="datetime-local"
              value={newSlot.datetime}
              onChange={e => setNewSlot(prev => ({ ...prev, datetime: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Duration (minutes)</label>
            <input
              type="number"
              value={newSlot.duration_minutes}
              onChange={e => setNewSlot(prev => ({ ...prev, duration_minutes: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Zoom Link (optional)</label>
            <input
              type="url"
              value={newSlot.zoom_link}
              onChange={e => setNewSlot(prev => ({ ...prev, zoom_link: e.target.value }))}
              placeholder="https://zoom.us/j/..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
