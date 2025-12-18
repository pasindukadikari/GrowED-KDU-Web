import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { approvalApi } from '../utils/api';
import './ApprovalManagement.css';

const ApprovalManagement = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('pending');
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [allApprovals, setAllApprovals] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    page: 1,
    limit: 10
  });

  useEffect(() => {
    fetchApprovalData();
  }, [activeTab, filters]);

  const fetchApprovalData = async () => {
    console.log('🔍 [FRONTEND] fetchApprovalData called, activeTab:', activeTab);
    try {
      setLoading(true);
      setError('');
      
      const [statsResponse, approvalsResponse] = await Promise.all([
        approvalApi.getApprovalStats(),
        activeTab === 'pending' 
          ? approvalApi.getPendingApprovals()
          : approvalApi.getAllApprovals(filters)
      ]);

      if (statsResponse.success) {
        setStats(statsResponse.data);
      }

      console.log('🔍 [FRONTEND] Approvals response:', approvalsResponse);
      console.log('🔍 [FRONTEND] Approvals response keys:', Object.keys(approvalsResponse));
      console.log('🔍 [FRONTEND] Approvals response data type:', typeof approvalsResponse.data);
      console.log('🔍 [FRONTEND] Approvals response data:', approvalsResponse.data);
      
      if (approvalsResponse.success) {
        console.log('🔍 [FRONTEND] Approvals data received:', approvalsResponse);
        console.log('🔍 [FRONTEND] Sample approval:', approvalsResponse.data[0]);
        console.log('🔍 [FRONTEND] Active tab:', activeTab);
        
        const approvalsData = approvalsResponse.data || [];
        console.log('🔍 [FRONTEND] Final approvals data:', approvalsData);
        
        if (activeTab === 'pending') {
          console.log('🔍 [FRONTEND] Setting pending approvals:', approvalsData.length, approvalsData);
          setPendingApprovals(approvalsData);
        } else {
          console.log('🔍 [FRONTEND] Setting all approvals:', approvalsData.length, approvalsData);
          setAllApprovals(approvalsData);
        }
      }
    } catch (error) {
      setError('Failed to fetch approval data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (approvalId) => {
    try {
      const response = await approvalApi.processApproval(approvalId, 'approve');
      if (response.ok) {
        setSuccess('Request approved successfully');
        fetchApprovalData();
        setShowDetails(false);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to approve request');
      }
    } catch (error) {
      setError('Error approving request');
    }
  };

  const handleReject = async (approvalId) => {
    if (!rejectionReason.trim()) {
      setError('Please provide a rejection reason');
      return;
    }

    try {
      const response = await approvalApi.processApproval(approvalId, 'reject', rejectionReason);
      if (response.ok) {
        setSuccess('Request rejected successfully');
        fetchApprovalData();
        setShowRejectModal(false);
        setShowDetails(false);
        setRejectionReason('');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to reject request');
      }
    } catch (error) {
      setError('Error rejecting request');
    }
  };

  const viewApprovalDetails = async (approval) => {
    try {
      const historyResponse = await approvalApi.getApprovalHistory(approval.request_id);
      if (historyResponse.ok) {
        const historyData = await historyResponse.json();
        setSelectedApproval({
          ...approval,
          history: historyData.data
        });
        setShowDetails(true);
      }
    } catch (error) {
      setError('Failed to fetch approval history');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      case 'APPROVED': return 'text-green-400 bg-green-400/10 border-green-400/30';
      case 'REJECTED': return 'text-red-400 bg-red-400/10 border-red-400/30';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'LECTURER': return '👨‍🏫';
      case 'COUNSELOR': return '👩‍⚕️';
      case 'ADMIN': return '👤';
      default: return '👤';
    }
  };

  const renderStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {stats.map(stat => (
        <div key={stat.user_type} className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white capitalize">{stat.user_type}s</h3>
            <span className="text-2xl">{getTypeIcon(stat.user_type.slice(0, -1))}</span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-400">Total</p>
              <p className="text-xl font-bold text-white">{stat.total_users}</p>
            </div>
            <div>
              <p className="text-slate-400">Approved</p>
              <p className="text-xl font-bold text-green-400">{stat.approved_count}</p>
            </div>
            <div>
              <p className="text-slate-400">Pending</p>
              <p className="text-xl font-bold text-yellow-400">{stat.pending_count}</p>
            </div>
            <div>
              <p className="text-slate-400">Inactive</p>
              <p className="text-xl font-bold text-red-400">{stat.inactive_count}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderApprovalCard = (approval) => {
    console.log('🔍 [FRONTEND] Rendering approval card:', approval);
    const userData = typeof approval.user_data === 'string' 
      ? JSON.parse(approval.user_data) 
      : approval.user_data;
    console.log('🔍 [FRONTEND] User data:', userData);

    return (
      <div key={approval.request_id} className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/10 hover:bg-white/15 transition-all">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{getTypeIcon(approval.request_type)}</span>
            <div>
              <h3 className="text-lg font-semibold text-white">{userData.first_name && userData.last_name ? `${userData.first_name} ${userData.last_name}` : userData.email || 'Unknown'}</h3>
              <p className="text-sm text-slate-300">{userData.email}</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(approval.status)}`}>
            {approval.status}
          </span>
        </div>

        {userData.department && (
          <p className="text-sm text-slate-400 mb-2">Department: {userData.department}</p>
        )}
        
        {userData.specialization && (
          <p className="text-sm text-slate-400 mb-2">Specialization: {userData.specialization}</p>
        )}

        {userData.qualification && (
          <p className="text-sm text-slate-400 mb-2">Qualification: {userData.qualification}</p>
        )}

        <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/10">
          <div className="text-xs text-slate-400">
            <p>Requested by: {approval.requested_by_username}</p>
            <p>Date: {new Date(approval.requested_at).toLocaleDateString()}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => viewApprovalDetails(approval)}
              className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-medium text-white transition-colors"
            >
              View Details
            </button>
            {approval.status === 'PENDING' && (
              <>
                <button
                  onClick={() => handleApprove(approval.request_id)}
                  className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded-lg text-xs font-medium text-white transition-colors"
                >
                  Approve
                </button>
                <button
                  onClick={() => {
                    setSelectedApproval(approval);
                    setShowRejectModal(true);
                  }}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded-lg text-xs font-medium text-white transition-colors"
                >
                  Reject
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <img
        src="/img/login-bg.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-900/90 to-slate-950/95" />

      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-6">
          <div className="flex items-center gap-3">
            <img src="/img/logo white.png" alt="GrowED KDU" className="h-9 w-auto drop-shadow-xl" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                GrowED KDU
              </p>
              <h1 className="text-xl font-semibold text-white">Approval Management</h1>
            </div>
          </div>
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-white/70 hover:bg-white/20 transition-colors"
          >
            ← Back
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
            {success}
          </div>
        )}

        {/* Statistics */}
        {renderStats()}

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-white/10">
          <button
            onClick={() => {
              setActiveTab('pending');
              setFilters({ status: '', type: '', page: 1, limit: 10 });
            }}
            className={`pb-3 px-4 font-semibold text-sm transition-colors ${
              activeTab === 'pending' 
                ? 'text-white border-b-2 border-indigo-500' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Pending Approvals ({pendingApprovals.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('all');
              setFilters({ status: '', type: '', page: 1, limit: 10 });
            }}
            className={`pb-3 px-4 font-semibold text-sm transition-colors ${
              activeTab === 'all' 
                ? 'text-white border-b-2 border-indigo-500' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Approvals
          </button>
        </div>

        {/* Filters for All Approvals */}
        {activeTab === 'all' && (
          <div className="flex gap-4 mb-6">
            <select
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value, page: 1})}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <select
              value={filters.type}
              onChange={(e) => setFilters({...filters, type: e.target.value, page: 1})}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="">All Types</option>
              <option value="LECTURER">Lecturer</option>
              <option value="COUNSELOR">Counselor</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
        )}

        {/* Approvals List */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="text-slate-400">Loading approvals...</div>
            </div>
          ) : activeTab === 'pending' && pendingApprovals.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-slate-400">No pending approvals</div>
            </div>
          ) : activeTab === 'all' && allApprovals.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-slate-400">No approvals found</div>
            </div>
          ) : (
            (() => {
              const approvalsToRender = activeTab === 'pending' ? pendingApprovals : allApprovals;
              console.log('🔍 [FRONTEND] About to render approvals:', approvalsToRender.length, approvalsToRender);
              return approvalsToRender.map(renderApprovalCard);
            })()
          )}
        </div>

        {/* Pagination for All Approvals */}
        {activeTab === 'all' && allApprovals.length > 0 && (
          <div className="flex justify-center gap-2 mt-8">
            <button
              onClick={() => setFilters({...filters, page: Math.max(1, filters.page - 1)})}
              disabled={filters.page === 1}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white transition-colors"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-white">
              Page {filters.page}
            </span>
            <button
              onClick={() => setFilters({...filters, page: filters.page + 1})}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
            >
              Next
            </button>
          </div>
        )}
      </main>

      {/* Approval Details Modal */}
      {showDetails && selectedApproval && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto border border-white/10">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-semibold text-white">Approval Details</h2>
              <button
                onClick={() => setShowDetails(false)}
                className="text-slate-400 hover:text-white"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2">Request Information</h3>
                <div className="bg-white/5 rounded-lg p-4">
                  <p><span className="text-slate-400">Type:</span> {selectedApproval.request_type}</p>
                  <p><span className="text-slate-400">Status:</span> <span className={`px-2 py-1 rounded text-xs ${getStatusColor(selectedApproval.status)}`}>{selectedApproval.status}</span></p>
                  <p><span className="text-slate-400">Requested:</span> {new Date(selectedApproval.requested_at).toLocaleString()}</p>
                  <p><span className="text-slate-400">Requested by:</span> {selectedApproval.requested_by_username}</p>
                </div>
              </div>

              {selectedApproval.history && selectedApproval.history.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-400 mb-2">Activity History</h3>
                  <div className="space-y-2">
                    {selectedApproval.history.map((activity) => (
                      <div key={activity.id} className="bg-white/5 rounded-lg p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium text-white">{activity.action}</p>
                            <p className="text-xs text-slate-400">by {activity.performer_username}</p>
                          </div>
                          <p className="text-xs text-slate-400">{new Date(activity.created_at).toLocaleString()}</p>
                        </div>
                        {activity.notes && (
                          <p className="text-xs text-slate-300 mt-2">{activity.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedApproval && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-xl p-6 max-w-md w-full border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">Reject Request</h2>
            <p className="text-slate-300 mb-4">
              Are you sure you want to reject this {selectedApproval.request_type.toLowerCase()} request?
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Please provide a reason for rejection..."
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/40 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30 resize-none"
              rows="4"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                  setSelectedApproval(null);
                }}
                className="flex-1 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(selectedApproval.request_id)}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalManagement;
