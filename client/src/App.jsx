import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Notifications from './pages/Notifications';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageDepartments from './pages/admin/ManageDepartments';
import ManageCourses from './pages/admin/ManageCourses';
import ManageUsers from './pages/admin/ManageUsers';
import ManageStudents from './pages/admin/ManageStudents';
import ManageComplaints from './pages/admin/ManageComplaints';
import ManageComplianceRules from './pages/admin/ManageComplianceRules';

// Faculty Pages
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import UploadAttendance from './pages/faculty/UploadAttendance';
import SubmitMarks from './pages/faculty/SubmitMarks';
import UpdateSyllabus from './pages/faculty/UpdateSyllabus';

// HOD Pages
import HODDashboard from './pages/hod/HODDashboard';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import ViewAttendance from './pages/student/ViewAttendance';
import ViewMarks from './pages/student/ViewMarks';
import Complaints from './pages/student/Complaints';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Common Routes */}
          <Route path="/notifications" element={
            <ProtectedRoute allowedRoles={['admin', 'hod', 'faculty', 'student']}>
              <Notifications />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/departments" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageDepartments />
            </ProtectedRoute>
          } />
          <Route path="/admin/courses" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageCourses />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageUsers />
            </ProtectedRoute>
          } />
          <Route path="/admin/students" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageStudents />
            </ProtectedRoute>
          } />
          <Route path="/admin/complaints" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageComplaints />
            </ProtectedRoute>
          } />
          <Route path="/admin/compliance-rules" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageComplianceRules />
            </ProtectedRoute>
          } />

          {/* HOD Routes */}
          <Route path="/hod" element={
            <ProtectedRoute allowedRoles={['hod']}>
              <HODDashboard />
            </ProtectedRoute>
          } />

          {/* Faculty Routes */}
          <Route path="/faculty" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <FacultyDashboard />
            </ProtectedRoute>
          } />
          <Route path="/faculty/upload-attendance" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <UploadAttendance />
            </ProtectedRoute>
          } />
          <Route path="/faculty/submit-marks" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <SubmitMarks />
            </ProtectedRoute>
          } />
          <Route path="/faculty/update-syllabus" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <UpdateSyllabus />
            </ProtectedRoute>
          } />

          {/* Student Routes */}
          <Route path="/student" element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          } />
          <Route path="/student/attendance" element={
            <ProtectedRoute allowedRoles={['student']}>
              <ViewAttendance />
            </ProtectedRoute>
          } />
          <Route path="/student/marks" element={
            <ProtectedRoute allowedRoles={['student']}>
              <ViewMarks />
            </ProtectedRoute>
          } />
          <Route path="/student/complaints" element={
            <ProtectedRoute allowedRoles={['student']}>
              <Complaints />
            </ProtectedRoute>
          } />

          {/* Redirect root to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Unauthorized page */}
          <Route path="/unauthorized" element={
            <div className="error-page">
              <h1>403 - Unauthorized</h1>
              <p>You don't have permission to access this page.</p>
            </div>
          } />

          {/* 404 Not Found */}
          <Route path="*" element={
            <div className="error-page">
              <h1>404 - Not Found</h1>
              <p>The page you're looking for doesn't exist.</p>
            </div>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
