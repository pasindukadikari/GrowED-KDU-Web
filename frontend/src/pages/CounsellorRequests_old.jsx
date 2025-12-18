import React, { useState, useEffect } from 'react';
import { getUserInfo } from '../utils/auth';

export default function CounsellorRequests() {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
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
    return false;
  });

  return (
    <div className="min-h-screen bg-gray-200">
      {/* Header Bar - Blue/Purple like your image */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 text-white py-4 px-6">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <span className="text-blue-600 font-bold text-sm">M</span>
          </div>
          <h1 className="text-xl font-bold text-center flex-1">
            Grow<span className="text-orange-400">ED</span> KDU
          </h1>
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6">🔔</div>
            <div className="w-8 h-8 bg-gray-400 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold text-gray-800 text-center mb-8">
            GrowED KDU - Student Counselling Services
          </h2>

          {/* White Container - exactly like your image */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            {/* Tab Navigation */}
            <div className="flex justify-center border-b border-gray-200 mb-6">
              <button
                onClick={() => setActiveTab('Pending')}
                className={`px-6 py-3 font-medium ${
                  activeTab === 'Pending'
                    ? 'text-gray-900 border-b-2 border-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => setActiveTab('Approved')}
                className={`px-6 py-3 font-medium ml-8 ${
                  activeTab === 'Approved'
                    ? 'text-gray-900 border-b-2 border-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Approved
              </button>
            </div>

            {/* Student List - matching your design exactly */}
            <div className="space-y-4">
              {filteredRequests.map((request) => (
                <div
                  key={request.id}
                  onClick={() => handleRequestClick(request)}
                  className="flex items-center justify-between py-3 hover:bg-gray-50 cursor-pointer rounded-md px-2 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 text-base">
                        {request.first_name} {request.last_name}
                      </div>
                      <div className="text-sm text-gray-500 uppercase font-medium">
                        {request.role}
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className="inline-block px-4 py-1 bg-yellow-300 text-yellow-900 text-sm font-semibold rounded-full">
                      {request.status}
                    </span>
                  </div>
                </div>
              ))}

              {filteredRequests.length === 0 && (
                <div className="text-center py-16 text-gray-400">
                  No {activeTab.toLowerCase()} requests found.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal - Matches your design exactly */}
      {showModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            {/* Student Header */}
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900 text-sm">
                  {selectedRequest.first_name} {selectedRequest.last_name}
                </div>
                <div className="text-xs text-gray-500">
                  {selectedRequest.email}
                </div>
              </div>
              <span className="px-2 py-1 bg-yellow-200 text-yellow-800 text-xs font-medium rounded-full border border-yellow-300">
                {selectedRequest.status}
              </span>
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-4">
              <div>
                <div className="text-xs font-semibold text-gray-700 mb-1">Date & Time</div>
                <div className="text-sm text-gray-900">
                  {selectedRequest.date_time}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-gray-700 mb-1">Reason</div>
                <div className="text-sm text-gray-700 leading-relaxed">
                  {selectedRequest.description}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-2 mt-6 pt-4 border-t border-gray-100">
              <button
                onClick={() => handleApprove(selectedRequest.id)}
                className="flex-1 bg-green-500 text-white py-2.5 px-4 rounded-xl font-medium text-sm hover:bg-green-600 transition-colors shadow-sm"
              >
                Approve
              </button>
              <button
                onClick={() => handleDecline(selectedRequest.id)}
                className="flex-1 bg-red-500 text-white py-2.5 px-4 rounded-xl font-medium text-sm hover:bg-red-600 transition-colors shadow-sm"
              >
                Decline
              </button>
            </div>

            {/* Close button - subtle */}
            <button
              onClick={() => setShowModal(false)}
              className="w-full mt-3 text-xs text-gray-400 hover:text-gray-600 transition-colors py-2"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}