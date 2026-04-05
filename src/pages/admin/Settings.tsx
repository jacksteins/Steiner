import React, { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { Button } from '../../components/UI/Button';

export default function AdminSettings() {
  const { state, dispatch } = useData();
  const [form, setForm] = useState(state.schoolSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(state.schoolSettings);
  }, [state.schoolSettings]);

  const handleSave = () => {
    dispatch({ type: 'SET_SETTINGS', payload: form });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleChange = (key: keyof typeof form, value: unknown) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-w-2xl space-y-6">
      {saved && (
        <div className="px-4 py-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Settings saved successfully!
        </div>
      )}

      {/* School Info */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 text-lg">School Information</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">School Name</label>
          <input
            type="text"
            value={form.school_name || ''}
            onChange={e => handleChange('school_name', e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">School Address</label>
          <input
            type="text"
            value={form.school_address || ''}
            onChange={e => handleChange('school_address', e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
            <input
              type="text"
              value={form.school_phone || ''}
              onChange={e => handleChange('school_phone', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Principal Name</label>
            <input
              type="text"
              value={form.principal_name || ''}
              onChange={e => handleChange('principal_name', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Login Banner Message</label>
          <textarea
            value={form.login_banner_message || ''}
            onChange={e => handleChange('login_banner_message', e.target.value)}
            rows={2}
            placeholder="Displayed on the login page..."
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
          />
        </div>
      </div>

      {/* Feature Toggles */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 text-lg">Feature Settings</h3>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-gray-800">Parent-Teacher Interviews Open</p>
            <p className="text-xs text-gray-400">Allow students to book interview slots</p>
          </div>
          <button
            onClick={() => handleChange('pti_is_open', !form.pti_is_open)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.pti_is_open ? 'bg-[#1a73e8]' : 'bg-gray-300'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.pti_is_open ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between py-2 border-t border-gray-50">
          <div>
            <p className="text-sm font-medium text-gray-800">Assignment Color Highlighting</p>
            <p className="text-xs text-gray-400">Enable custom highlight colors for assignments</p>
          </div>
          <button
            onClick={() => handleChange('assignment_color_highlighting_enabled', !form.assignment_color_highlighting_enabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.assignment_color_highlighting_enabled ? 'bg-[#1a73e8]' : 'bg-gray-300'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.assignment_color_highlighting_enabled ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between py-2 border-t border-gray-50">
          <div>
            <p className="text-sm font-medium text-gray-800">Students Can View Previous Years</p>
            <p className="text-xs text-gray-400">Allow students to view data from past school years</p>
          </div>
          <button
            onClick={() => handleChange('students_can_view_previous_years', !form.students_can_view_previous_years)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.students_can_view_previous_years ? 'bg-[#1a73e8]' : 'bg-gray-300'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.students_can_view_previous_years ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      {/* Attendance Thresholds */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
        <h3 className="font-semibold text-gray-900 text-lg">Attendance Thresholds</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Absence Alert Threshold</label>
            <input
              type="number"
              value={form.attendance_absence_threshold}
              onChange={e => handleChange('attendance_absence_threshold', parseInt(e.target.value) || 0)}
              min={1}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
            <p className="text-xs text-gray-400 mt-1">Alert when student reaches this many absences</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Late Alert Threshold</label>
            <input
              type="number"
              value={form.attendance_late_threshold}
              onChange={e => handleChange('attendance_late_threshold', parseInt(e.target.value) || 0)}
              min={1}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a73e8]"
            />
            <p className="text-xs text-gray-400 mt-1">Alert when student reaches this many late arrivals</p>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button variant="primary" size="lg" onClick={handleSave}>Save Settings</Button>
      </div>
    </div>
  );
}
