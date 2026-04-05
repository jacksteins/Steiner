import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DataProvider } from './contexts/DataContext';
import { AuthProvider } from './contexts/AuthContext';
import { AppLayout } from './components/Layout/AppLayout';

// Auth pages
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Student pages
import StudentDashboard from './pages/student/Dashboard';
import StudentMarkLogbook from './pages/student/MarkLogbook';
import StudentReportCard from './pages/student/ReportCard';
import StudentInfractions from './pages/student/Infractions';
import StudentInterviews from './pages/student/ParentTeacherInterviews';

// Teacher pages
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherAttendance from './pages/teacher/Attendance';
import TeacherClasses from './pages/teacher/Classes';
import TeacherMarkLogbook from './pages/teacher/MarkLogbook';
import TeacherReportCards from './pages/teacher/ReportCards';
import StudentSpotlight from './pages/teacher/StudentSpotlight';
import TeacherInterviews from './pages/teacher/ParentTeacherInterviews';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminClasses from './pages/admin/Classes';
import AdminAttendanceMonitor from './pages/admin/AttendanceMonitor';
import AdminInfractions from './pages/admin/Infractions';
import AdminReportCards from './pages/admin/ReportCards';
import AdminScheduleBuilder from './pages/admin/ScheduleBuilder';
import AdminSchoolYears from './pages/admin/SchoolYears';
import AdminAuditLogs from './pages/admin/AuditLogs';
import AdminSettings from './pages/admin/Settings';

function AppRoutes() {
  return (
    <Routes>
      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Student portal */}
      <Route element={<AppLayout title="Dashboard" requiredRole="STUDENT" />}>
        <Route path="/student" element={<StudentDashboard />} />
      </Route>
      <Route element={<AppLayout title="Mark Logbook" requiredRole="STUDENT" />}>
        <Route path="/student/marks" element={<StudentMarkLogbook />} />
      </Route>
      <Route element={<AppLayout title="Report Card" requiredRole="STUDENT" />}>
        <Route path="/student/report-card" element={<StudentReportCard />} />
      </Route>
      <Route element={<AppLayout title="Infractions" requiredRole="STUDENT" />}>
        <Route path="/student/infractions" element={<StudentInfractions />} />
      </Route>
      <Route element={<AppLayout title="Parent-Teacher Interviews" requiredRole="STUDENT" />}>
        <Route path="/student/interviews" element={<StudentInterviews />} />
      </Route>

      {/* Teacher portal */}
      <Route element={<AppLayout title="Dashboard" requiredRole="TEACHER" />}>
        <Route path="/teacher" element={<TeacherDashboard />} />
      </Route>
      <Route element={<AppLayout title="Classes" requiredRole="TEACHER" />}>
        <Route path="/teacher/classes" element={<TeacherClasses />} />
      </Route>
      <Route element={<AppLayout title="Attendance" requiredRole="TEACHER" />}>
        <Route path="/teacher/attendance" element={<TeacherAttendance />} />
      </Route>
      <Route element={<AppLayout title="Mark Logbook" requiredRole="TEACHER" />}>
        <Route path="/teacher/marks" element={<TeacherMarkLogbook />} />
      </Route>
      <Route element={<AppLayout title="Report Cards" requiredRole="TEACHER" />}>
        <Route path="/teacher/report-cards" element={<TeacherReportCards />} />
      </Route>
      <Route element={<AppLayout title="Student Spotlight" requiredRole="TEACHER" />}>
        <Route path="/teacher/spotlight" element={<StudentSpotlight />} />
      </Route>
      <Route element={<AppLayout title="Parent-Teacher Interviews" requiredRole="TEACHER" />}>
        <Route path="/teacher/interviews" element={<TeacherInterviews />} />
      </Route>

      {/* Admin portal */}
      <Route element={<AppLayout title="Admin Dashboard" requiredRole="ADMIN" />}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>
      <Route element={<AppLayout title="Users" requiredRole="ADMIN" />}>
        <Route path="/admin/users" element={<AdminUsers />} />
      </Route>
      <Route element={<AppLayout title="Classes" requiredRole="ADMIN" />}>
        <Route path="/admin/classes" element={<AdminClasses />} />
      </Route>
      <Route element={<AppLayout title="Attendance Monitor" requiredRole="ADMIN" />}>
        <Route path="/admin/attendance" element={<AdminAttendanceMonitor />} />
      </Route>
      <Route element={<AppLayout title="Infractions" requiredRole="ADMIN" />}>
        <Route path="/admin/infractions" element={<AdminInfractions />} />
      </Route>
      <Route element={<AppLayout title="Report Cards" requiredRole="ADMIN" />}>
        <Route path="/admin/report-cards" element={<AdminReportCards />} />
      </Route>
      <Route element={<AppLayout title="Schedule Builder" requiredRole="ADMIN" />}>
        <Route path="/admin/schedule" element={<AdminScheduleBuilder />} />
      </Route>
      <Route element={<AppLayout title="School Years" requiredRole="ADMIN" />}>
        <Route path="/admin/school-years" element={<AdminSchoolYears />} />
      </Route>
      <Route element={<AppLayout title="Audit Logs" requiredRole="ADMIN" />}>
        <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
      </Route>
      <Route element={<AppLayout title="Settings" requiredRole="ADMIN" />}>
        <Route path="/admin/settings" element={<AdminSettings />} />
      </Route>

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <DataProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </DataProvider>
    </BrowserRouter>
  );
}
