import React from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { Button } from '../../components/UI/Button';
import { formatDateTime } from '../../lib/utils';

export default function StudentInterviews() {
  const { state, dispatch } = useData();
  const { currentUser } = useAuth();
  const { activeYear } = useSchoolYear();

  if (!currentUser) return null;

  const ptiOpen = state.schoolSettings.pti_is_open;

  const myBooking = state.interviewBookings.find(b => b.student_id === currentUser.id);

  const slots = state.interviewSlots.filter(
    s => s.school_year_id === activeYear?.id
  );

  const availableSlots = slots.filter(s => !s.is_booked);
  const bookedSlot = myBooking ? slots.find(s => s.id === myBooking.slot_id) : null;
  const bookedTeacher = bookedSlot
    ? state.profiles.find(p => p.id === bookedSlot.teacher_id)
    : null;

  const handleBook = (slotId: string) => {
    dispatch({ type: 'BOOK_INTERVIEW', slot_id: slotId, student_id: currentUser.id });
  };

  const handleCancel = () => {
    if (myBooking) {
      dispatch({ type: 'CANCEL_BOOKING', slot_id: myBooking.slot_id });
    }
  };

  if (!ptiOpen) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Interviews Not Yet Open</h3>
        <p className="text-gray-500 text-sm">
          Parent-Teacher Interview booking is currently closed. Check back when your school opens registration.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* My booking */}
      {bookedSlot && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-green-900 mb-1">Your Interview is Booked!</h3>
              <p className="text-green-700 text-sm">
                <strong>{formatDateTime(bookedSlot.datetime)}</strong>
              </p>
              <p className="text-green-600 text-sm mt-0.5">
                {bookedSlot.duration_minutes} minutes with {bookedTeacher?.first_name} {bookedTeacher?.last_name}
              </p>
              {bookedSlot.zoom_link && (
                <a
                  href={bookedSlot.zoom_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mt-2"
                >
                  Join Zoom
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={handleCancel}>Cancel</Button>
          </div>
        </div>
      )}

      {/* Available slots */}
      {!myBooking && (
        <>
          <h3 className="font-semibold text-gray-900">Available Slots</h3>
          {availableSlots.length === 0 ? (
            <p className="text-gray-400 text-sm">No available slots at this time.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {availableSlots.map(slot => {
                const teacher = state.profiles.find(p => p.id === slot.teacher_id);
                return (
                  <div key={slot.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                    <p className="font-medium text-gray-900 text-sm">
                      {formatDateTime(slot.datetime)}
                    </p>
                    <p className="text-gray-500 text-xs mt-0.5">
                      {slot.duration_minutes} min — {teacher?.first_name} {teacher?.last_name}
                    </p>
                    <Button
                      variant="primary"
                      size="sm"
                      className="mt-3 w-full"
                      onClick={() => handleBook(slot.id)}
                    >
                      Book This Slot
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
