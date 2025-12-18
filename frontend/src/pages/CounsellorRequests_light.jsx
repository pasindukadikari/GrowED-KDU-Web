import React, { useState, useEffect } from 'react';

export default function CounsellorRequests() {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [activeTab, setActiveTab] = useState('Pending');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    setRequests([
      {
        id: 1,
        first_name: 'Melani',
        last_name: 'Sadiyan',
        email: 'A-13765657@kdu.ac.lk',
        status: 'Pending',
        date_time: '2025-05-20 at 10:00 AM',
        reason: 'Academic guidance for final year project selection.'
      },
      {
        id: 2,
        first_name: 'Pasindu',
        last_name: 'Adikari',
        email: 'pasindu@kdu.ac.lk',
        status: 'Pending',
        date_time: '2025-05-20 at 11:00 AM',
        reason: 'Career guidance discussion needed.'
      },
      {
        id: 3,
        first_name: 'Yuvini',
        last_name: 'Wickramarathne',
        email: 'yuvini@kdu.ac.lk',
        status: 'Pending',
        date_time: '2025-05-20 at 02:00 PM',
        reason: 'Personal counselling for stress management.'
      },
      {
        id: 4,
        first_name: 'Sanuji',
        last_name: 'Wickramathunga',
        email: 'sanuji@kdu.ac.lk',
        status: 'Pending',
        date_time: '2025-05-20 at 03:30 PM',
        reason: 'Academic support for course selection.'
      }
    ]);
  }, []);

  const handleRequestClick = (request) => {
    setSelectedRequest(request);
    setShowModal(true);
  };

  const handleApprove = () => {
    setRequests(prev => prev.map(req => 
      req.id === selectedRequest.id ? { ...req, status: 'Approved' } : req
    ));
    setShowModal(false);
  };

  const handleDecline = () => {
    setRequests(prev => prev.map(req => 
      req.id === selectedRequest.id ? { ...req, status: 'Declined' } : req
    ));
    setShowModal(false);
  };

  const filteredRequests = requests.filter(req => {
    if (activeTab === 'Pending') return req.status === 'Pending';
    if (activeTab === 'Approved') return req.status === 'Approved';
    return true;
  });

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#2C3E96' }}>
      {/* Header */}
      <div style={{ 
        background: 'linear-gradient(90deg, #2C3E96 0%, #4A5AA8 100%)',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ width: '32px', height: '32px', backgroundColor: '#6B7280', borderRadius: '50%' }}></div>
        <h1 style={{ color: 'white', fontSize: '20px', fontWeight: '600', margin: 0 }}>
          Grow<span style={{ color: '#F59E0B' }}>ED</span> KDU
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ color: 'white', fontSize: '20px' }}>🔔</div>
          <div style={{ width: '32px', height: '32px', backgroundColor: '#6B7280', borderRadius: '50%' }}></div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ 
        backgroundColor: '#E5E7EB', 
        minHeight: 'calc(100vh - 64px)',
        padding: '40px 20px'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ 
            textAlign: 'center', 
            fontSize: '18px', 
            color: '#374151',
            marginBottom: '32px',
            fontWeight: '500'
          }}>
            GrowED KDU - Student Counselling Services
          </h2>

          {/* White Container */}
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '12px',
            padding: '32px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}>
            {/* Tabs */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
              <div style={{ display: 'flex', borderBottom: '2px solid #E5E7EB' }}>
                <button
                  onClick={() => setActiveTab('Pending')}
                  style={{
                    padding: '12px 24px',
                    fontSize: '14px',
                    fontWeight: '500',
                    border: 'none',
                    background: 'none',
                    color: activeTab === 'Pending' ? '#000' : '#9CA3AF',
                    borderBottom: activeTab === 'Pending' ? '2px solid #000' : 'none',
                    cursor: 'pointer'
                  }}
                >
                  Pending
                </button>
                <button
                  onClick={() => setActiveTab('Approved')}
                  style={{
                    padding: '12px 24px',
                    fontSize: '14px',
                    fontWeight: '500',
                    border: 'none',
                    background: 'none',
                    color: activeTab === 'Approved' ? '#000' : '#9CA3AF',
                    borderBottom: activeTab === 'Approved' ? '2px solid #000' : 'none',
                    cursor: 'pointer'
                  }}
                >
                  Approved
                </button>
              </div>
            </div>

            {/* Students List */}
            <div>
              {filteredRequests.map((request, index) => (
                <div
                  key={request.id}
                  onClick={() => handleRequestClick(request)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '16px 0',
                    borderBottom: index < filteredRequests.length - 1 ? '1px solid #F3F4F6' : 'none',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    {/* Purple User Icon */}
                    <div style={{ 
                      width: '40px', 
                      height: '40px', 
                      backgroundColor: '#E0E7FF', 
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <svg width="20" height="20" fill="#7C3AED" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '500', color: '#111827' }}>
                        {request.first_name} {request.last_name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#6B7280' }}>
                        INTERN/STUDENT
                      </div>
                    </div>
                  </div>
                  
                  {/* Yellow Pending Badge */}
                  <span style={{
                    backgroundColor: '#FEF3C7',
                    color: '#92400E',
                    padding: '4px 12px',
                    borderRadius: '16px',
                    fontSize: '12px',
                    fontWeight: '500',
                    border: '1px solid #FBBF24'
                  }}>
                    {request.status}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedRequest && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            width: '400px',
            maxWidth: '90vw'
          }}>
            {/* Student Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  backgroundColor: '#E0E7FF', 
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <svg width="20" height="20" fill="#7C3AED" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: '500' }}>
                    {selectedRequest.first_name} {selectedRequest.last_name}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6B7280' }}>
                    {selectedRequest.email}
                  </div>
                </div>
              </div>
              <span style={{
                backgroundColor: '#FEF3C7',
                color: '#92400E',
                padding: '4px 12px',
                borderRadius: '16px',
                fontSize: '12px',
                fontWeight: '500'
              }}>
                {selectedRequest.status}
              </span>
            </div>

            {/* Details */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#6B7280', marginBottom: '4px' }}>
                  Date & Time
                </div>
                <div style={{ fontSize: '14px', color: '#111827' }}>
                  {selectedRequest.date_time}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#6B7280', marginBottom: '4px' }}>
                  Reason
                </div>
                <div style={{ fontSize: '14px', color: '#111827' }}>
                  {selectedRequest.reason}
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
              <button
                onClick={handleApprove}
                style={{
                  flex: 1,
                  backgroundColor: '#10B981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                Approve
              </button>
              <button
                onClick={handleDecline}
                style={{
                  flex: 1,
                  backgroundColor: '#EF4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                Decline
              </button>
            </div>

            <button
              onClick={() => setShowModal(false)}
              style={{
                width: '100%',
                backgroundColor: 'transparent',
                border: 'none',
                color: '#6B7280',
                fontSize: '14px',
                cursor: 'pointer',
                padding: '8px'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}