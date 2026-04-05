import React from 'react';
import { useData } from '../../contexts/DataContext';
import { useSchoolYear } from '../../hooks/useSchoolYear';
import { StatCard } from '../../components/UI/Card';

export default function AdminDashboard() {
  const { state } = useData();
  const { activeYear } = useSchoolYear();

  const students = state.profiles.filter(p => p.role === 'STUDENT' && p.is_active);
  const teachers = state.profiles.filter(p => p.role === 'TEACHER' && p.is_active);
  const classes = state.classSections.filter(c => c.school_year_id === activeYear?.id);

  const today = new Date().toISOString().split('T')[0];
  const todaySessions = state.attendanceSessions.filter(s => s.date === today);
  const submittedToday = todaySessions.filter(s => s.is_submitted).length;
  const totalClassesWithStudents = classes.filter(c =>
    state.enrollments.some(e => e.class_section_id === c.id)
  ).length;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#1a73e8] to-blue-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">Admin Dashboard</h2>
        <p className="text-blue-100">{activeYear?.label} — School Management Overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Students"
          value={students.length}
          color="blue"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          }
        />
        <StatCard
          label="Total Teachers"
          value={teachers.length}
          color="green"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
        />
        <StatCard
          label="Total Classes"
          value={classes.length}
          color="purple"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          }
        />
        <StatCard
          label="Attendance Submitted Today"
          value={`${submittedToday} / ${totalClassesWithStudents}`}
          color="yellow"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
        />
      </div>

      {/* Quick stats grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Infractions</h3>
          {state.infractions.length === 0 ? (
            <p className="text-gray-400 text-sm">No infractions on record.</p>
          ) : (
            <div className="space-y-2">
              {state.infractions.slice(0, 5).map(inf => {
                const student = state.profiles.find(p => p.id === inf.student_id);
                return (
                  <div key={inf.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700">{student?.first_name} {student?.last_name}</span>
                    <span className="text-gray-400">{inf.category} — {inf.date}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-4">School Settings</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">School Name</span>
              <span className="text-gray-800 font-medium">{state.schoolSettings.school_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">PTI Status</span>
              <span className={state.schoolSettings.pti_is_open ? 'text-green-700 font-medium' : 'text-gray-400'}>
                {state.schoolSettings.pti_is_open ? 'Open' : 'Closed'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Active Year</span>
              <span className="text-gray-800 font-medium">{activeYear?.label}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
