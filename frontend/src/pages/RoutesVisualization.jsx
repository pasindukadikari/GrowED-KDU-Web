import React from 'react';
import { Link } from 'react-router-dom';

export default function RoutesVisualization() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6 text-center">GrowED KDU - Page Routes Visualization</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Public Routes */}
        <div className="kdu-card p-6">
          <h2 className="text-xl font-semibold mb-4 text-brand-indigo">Public Routes</h2>
          <ul className="space-y-2">
            <li><Link to="/" className="text-brand-purple hover:underline">/ (Welcome)</Link></li>
            <li><Link to="/welcome" className="text-brand-purple hover:underline">/welcome</Link></li>
            <li><Link to="/home" className="text-brand-purple hover:underline">/home</Link></li>
            <li><Link to="/login" className="text-brand-purple hover:underline">/login</Link></li>
            <li><Link to="/signup" className="text-brand-purple hover:underline">/signup</Link></li>
            <li><Link to="/dashboard" className="text-brand-purple hover:underline">/dashboard</Link></li>
          </ul>
        </div>
        
        {/* Admin Routes */}
        <div className="kdu-card p-6">
          <h2 className="text-xl font-semibold mb-4 text-green-600">Admin Routes</h2>
          <ul className="space-y-2">
            <li><Link to="/admin/dashboard" className="text-green-500 hover:underline">/admin/dashboard</Link></li>
            <li><Link to="/admin/attendance" className="text-green-500 hover:underline">/admin/attendance</Link></li>
            <li><Link to="/admin/chats" className="text-green-500 hover:underline">/admin/chats</Link></li>
          </ul>
        </div>
        
        {/* Counsellor Routes */}
        <div className="kdu-card p-6">
          <h2 className="text-xl font-semibold mb-4 text-purple-600">Counsellor Routes</h2>
          <ul className="space-y-2">
            <li><Link to="/counsellor/dashboard" className="text-purple-500 hover:underline">/counsellor/dashboard</Link></li>
            <li><Link to="/counsellor/requests" className="text-purple-500 hover:underline">/counsellor/requests</Link></li>
          </ul>
        </div>
        
        {/* Lecturer Routes */}
        <div className="kdu-card p-6">
          <h2 className="text-xl font-semibold mb-4 text-yellow-600">Lecturer Routes</h2>
          <ul className="space-y-2">
            <li><Link to="/lecturer/dashboard" className="text-yellow-500 hover:underline">/lecturer/dashboard</Link></li>
          </ul>
        </div>
        
        {/* User Routes */}
        <div className="kdu-card p-6">
          <h2 className="text-xl font-semibold mb-4 text-red-600">User Routes</h2>
          <ul className="space-y-2">
            <li><Link to="/profile" className="text-red-500 hover:underline">/profile</Link></li>
            <li><Link to="/chat" className="text-red-500 hover:underline">/chat</Link></li>
          </ul>
        </div>
        
        {/* Navigation Links */}
        <div className="kdu-card p-6">
          <h2 className="text-xl font-semibold mb-4 text-indigo-600">Navigation</h2>
          <p className="mb-4">All routes are accessible through the main navigation bar:</p>
          <ul className="space-y-2">
            <li>Home</li>
            <li>Dashboard</li>
            <li>Counsellor Requests</li>
            <li>Admin Dashboard</li>
            <li>Counsellor Dashboard</li>
            <li>Lecturer Dashboard</li>
            <li>Chat</li>
            <li>Profile</li>
            <li>Log in</li>
            <li>Sign up</li>
          </ul>
        </div>
      </div>
      
      <div className="mt-8 p-6 bg-blue-50 rounded-lg">
        <h2 className="text-xl font-semibold mb-2">Implementation Notes</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>All pages are now properly routed in AppRoutes.jsx</li>
          <li>Navigation links have been added to the Navbar component</li>
          <li>Protected routes require authentication</li>
          <li>Missing component imports have been fixed</li>
          <li>Global Tailwind CSS styles have been implemented for consistent styling</li>
        </ul>
      </div>
    </div>
  );
}