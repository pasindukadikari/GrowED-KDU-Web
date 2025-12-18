import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated } from './utils/auth';

// Import pages
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import ApprovalManagement from './pages/ApprovalManagement.jsx';
import AdminAttendance from './pages/AdminAttendance.jsx';
import AdminChats from './pages/AdminChats.jsx';
import AdminProfile from './pages/AdminProfile.jsx';
import ChatRoom from './pages/ChatRoom.jsx';
import CounsellorDashboard from './pages/CounsellorDashboard.jsx';
import CounsellorRequests from './pages/CounsellorRequests.jsx';
import CounsellorProfile from './pages/CounsellorProfile.jsx';
import ResourcesUpload from './pages/ResourcesUpload.jsx';
import LecturerDashboard from './pages/LecturerDashboard.jsx';
import LecturerProfile from './pages/LecturerProfile.jsx';
import LecturerResources from './pages/LecturerResources.jsx';
import Profile from './pages/Profile.jsx';
import Welcome from './pages/Welcome.jsx';
import Dashboard from './pages/Dashboard.jsx';
import RoutesVisualization from './pages/RoutesVisualization.jsx';
import FigmaLanding from './pages/FigmaLanding.jsx';

// Auth guard for protected routes
const ProtectedRoute = ({ element }) => {
  return isAuthenticated() ? element : <Navigate to="/login" replace />;
};

// Routes component
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<FigmaLanding />} />
      <Route path="/figma" element={<FigmaLanding />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/home" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/routes" element={<RoutesVisualization />} />
      
      {/* Protected routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute element={<AdminDashboard />} />} />
      <Route path="/admin/approvals" element={<ProtectedRoute element={<ApprovalManagement />} />} />
      <Route path="/admin/attendance" element={<ProtectedRoute element={<AdminAttendance />} />} />
      <Route path="/admin/chats" element={<ProtectedRoute element={<AdminChats />} />} />
      <Route path="/admin/profile" element={<ProtectedRoute element={<AdminProfile />} />} />
      <Route path="/chat" element={<ProtectedRoute element={<ChatRoom />} />} />
      <Route path="/counsellor/dashboard" element={<ProtectedRoute element={<CounsellorDashboard />} />} />
      <Route path="/counsellor/requests" element={<ProtectedRoute element={<CounsellorRequests />} />} />
      <Route path="/counsellor/resources" element={<ProtectedRoute element={<ResourcesUpload />} />} />
      <Route path="/counsellor/profile" element={<ProtectedRoute element={<CounsellorProfile />} />} />
      <Route path="/lecturer/dashboard" element={<ProtectedRoute element={<LecturerDashboard />} />} />
      <Route path="/lecturer/profile" element={<ProtectedRoute element={<LecturerProfile />} />} />
      <Route path="/lecturer/resources" element={<ProtectedRoute element={<LecturerResources />} />} />
      <Route path="/profile" element={<ProtectedRoute element={<Profile />} />} />
        
      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;