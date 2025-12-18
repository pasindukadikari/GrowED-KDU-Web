import React, { useState, useEffect } from 'react';
import { getUserInfo } from '../utils/auth';

export default function CounsellorRequests() {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('Pending');
  const [showModal, setShowModal] = useState(false);
  const userInfo = getUserInfo();

  useEffect(() => {
    // Load mock data that matches your design
    setRequests([
      {
        id: 1,
        first_name: 'Melani',
        last_name: 'Sadiyan',
        email: 'melani@students.kdu.ac.lk',
        role: 'INTERN/STUDENT',
        subject: 'Academic guidance for their year project',
        description: 'Need guidance for final year project selection and methodology.',
        priority: 'HIGH',
        status: 'PENDING',
        created_at: '2025-10-08 09:30:00',
        date_time: '2025-10-08 at 10:30 AM'
      },
      {
        id: 2,
        first_name: 'Pasindu',
        last_name: 'Adikari',
        email: 'pasindu@students.kdu.ac.lk',
        role: 'INTERN/STUDENT',
        subject: 'Career Guidance',
        description: 'Want to discuss career options after graduation and internship opportunities.',
        priority: 'MEDIUM',
        status: 'PENDING',
        created_at: '2025-10-08 08:15:00',
        date_time: '2025-10-08 at 11:00 AM'
      },
      {
        id: 3,
        first_name: 'Yuvini',
        last_name: 'Wickramarathne',
        email: 'yuvini@students.kdu.ac.lk',
        role: 'INTERN/STUDENT',
        subject: 'Personal Counselling',
        description: 'Dealing with stress and time management issues during final semester.',
        priority: 'HIGH',
        status: 'PENDING',
        created_at: '2025-10-08 07:45:00',
        date_time: '2025-10-08 at 02:00 PM'
      },
      {
        id: 4,
        first_name: 'Sanuji',
        last_name: 'Wickramathunga',
        email: 'sanuji@students.kdu.ac.lk',
        role: 'INTERN/STUDENT',
        subject: 'Academic Support',
        description: 'Need help with course selection for next semester and elective choices.',
        priority: 'MEDIUM',
        status: 'PENDING',
        created_at: '2025-10-08 07:20:00',
        date_time: '2025-10-08 at 03:30 PM'
      }
    ]);
  }, []);

  const handleRequestClick = (request) => {
    setSelectedRequest(request);
    setShowModal(true);
  };

  const handleApprove = async (requestId) => {
    // Update request status to approved
    setRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { ...req, status: 'APPROVED' }
        : req
    ));
    setShowModal(false);
    setSelectedRequest(null);
  };

  const handleDecline = async (requestId) => {
    // Update request status to declined
    setRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { ...req, status: 'DECLINED' }
        : req
    ));
    setShowModal(false);
    setSelectedRequest(null);
  };

  // Filter requests based on active tab
  const filteredRequests = requests.filter(req => {
    if (activeTab === 'Pending') return req.status === 'PENDING';
    if (activeTab === 'Approved') return req.status === 'APPROVED';
          priority: 'HIGH',
          created_at: '2025-10-07 10:45:00'
        },
        {
          id: 4,
          first_name: 'Sanuji',
          last_name: 'Wickramathunga',
          email: 'sanuji@students.kdu.ac.lk',
          subject: 'Academic Support',
          description: 'Need help with course selection for next semester.',
          priority: 'LOW',
          created_at: '2025-10-07 09:20:00'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (requestId) => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
      const response = await fetch(`${baseUrl}/api/counselling-requests/${requestId}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'APPROVED',
          counsellorId: userInfo?.id || 1,
          sessionDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
          notes: 'Approved for counselling session'
        })
      });
      
      const data = await response.json();
      if (data.ok) {
        alert('Request approved successfully!');
        // Remove from pending requests
        setRequests(requests.filter(req => req.id !== requestId));
        setSelectedRequest(null);
      }
    } catch (error) {
      console.error('Error approving request:', error);
      // Simulate approval for development
      alert('Request approved successfully!');
      setRequests(requests.filter(req => req.id !== requestId));
      setSelectedRequest(null);
    }
  };

  const handleDecline = async (requestId) => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
      const response = await fetch(`${baseUrl}/api/counselling-requests/${requestId}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'DECLINED',
          counsellorId: userInfo?.id || 1,
          notes: 'Request declined'
        })
      });
      
      const data = await response.json();
      if (data.ok) {
        alert('Request declined');
        // Remove from pending requests
        setRequests(requests.filter(req => req.id !== requestId));
        setSelectedRequest(null);
      }
    } catch (error) {
      console.error('Error declining request:', error);
      // Simulate decline for development
      alert('Request declined');
      setRequests(requests.filter(req => req.id !== requestId));
      setSelectedRequest(null);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return 'bg-red-100 text-red-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'LOW': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-indigo-600 text-white py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-center">GrowED KDU - Student Counselling Services</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex">
              <button
                className={`py-4 px-8 border-b-2 font-medium text-sm ${
                  activeTab === 'Pending'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab('Pending')}
              >
                Pending
              </button>
              <button
                className={`py-4 px-8 border-b-2 font-medium text-sm ${
                  activeTab === 'Approved'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab('Approved')}
              >
                Approved
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="p-6">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading requests...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No pending requests</p>
                ) : (
                  requests.map((request) => (
                    <div
                      key={request.id}
                      className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                      onClick={() => setSelectedRequest(request)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="bg-indigo-100 p-2 rounded-full">
                            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {request.first_name} {request.last_name}
                            </h3>
                            <p className="text-sm text-gray-600">{request.email}</p>
                            <p className="text-sm text-gray-800 mt-1">{request.subject}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(request.priority)}`}>
                            {request.priority}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleApprove(request.id);
                            }}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDecline(request.id);
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Request Detail Modal */}
        {selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                {selectedRequest.first_name} {selectedRequest.last_name}
              </h2>
              
              <div className="space-y-3 mb-6">
                <div>
                  <span className="font-medium text-gray-700">Date & Time:</span>
                  <p className="text-gray-600">{new Date(selectedRequest.created_at).toLocaleString()}</p>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700">Subject:</span>
                  <p className="text-gray-600">{selectedRequest.subject}</p>
                </div>
                
                <div>
                  <span className="font-medium text-gray-700">Reason:</span>
                  <p className="text-gray-600">{selectedRequest.description}</p>
                </div>
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => handleApprove(selectedRequest.id)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleDecline(selectedRequest.id)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
                >
                  Decline
                </button>
              </div>
              
              <button
                onClick={() => setSelectedRequest(null)}
                className="w-full mt-3 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
