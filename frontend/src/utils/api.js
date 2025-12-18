// API utility functions
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4001';

// Generic API call function
export const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  const config = {
    ...defaultOptions,
    ...options,
  };
  
  try {
    const response = await fetch(url, config);
    return response;
  } catch (error) {
    console.error(`API call failed for ${url}:`, error);
    throw error;
  }
};

// Helper functions for common HTTP methods
export const get = async (endpoint) => {
  return apiCall(endpoint, { method: 'GET' });
};

export const post = async (endpoint, data) => {
  return apiCall(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const put = async (endpoint, data) => {
  return apiCall(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
};

export const del = async (endpoint) => {
  return apiCall(endpoint, { method: 'DELETE' });
};

// Specific API functions for different features
export const appointmentApi = {
  getAppointments: (counsellorId) => get(`/api/counsellor/${counsellorId}/appointments`),
  updateAppointmentStatus: (id, status) => put(`/api/appointments/${id}/status`, { status }),
  createAppointment: (appointmentData) => post('/api/appointments', appointmentData),
};

export const counsellorNotificationApi = {
  getUnreadCount: (counsellorId) => get(`/api/counsellor/notifications/unread?counsellorId=${counsellorId}`),
  getRecentNotifications: (counsellorId, limit = 10) => get(`/api/counsellor/notifications/recent?counsellorId=${counsellorId}&limit=${limit}`),
  getAppointmentNotifications: (counsellorId, limit = 10) => get(`/api/counsellor/notifications/appointments?counsellorId=${counsellorId}&limit=${limit}`),
  markAsRead: (notificationId) => put(`/api/counsellor/notifications/${notificationId}/read`),
  markAllAsRead: (counsellorId) => put(`/api/counsellor/notifications/read-all?counsellorId=${counsellorId}`),
};

export const lecturerNotificationApi = {
  getUnreadCount: (lecturerId) => get(`/api/lecturer/notifications/unread?lecturerId=${lecturerId}`),
  getRecentNotifications: (lecturerId, limit = 10) => get(`/api/lecturer/notifications/recent?lecturerId=${lecturerId}&limit=${limit}`),
  markAsRead: (notificationId) => put(`/api/lecturer/notifications/${notificationId}/read`),
  markAllAsRead: (lecturerId) => put(`/api/lecturer/notifications/read-all?lecturerId=${lecturerId}`),
};

export const attendanceApi = {
  uploadAttendance: (data) => post('/api/attendance/upload', data),
  importAttendanceFromUrl: (url) => post('/api/attendance/import', { url }),
};

export const chatApi = {
  getChats: () => get('/api/chats'),
  sendMessage: (chatId, message) => post(`/api/chats/${chatId}/messages`, { message }),
};

export const resourceApi = {
  // Get all resources with optional filters
  getResources: async (filters = {}) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const url = queryParams.toString() ? `${API_BASE}/api/resources?${queryParams}` : `${API_BASE}/api/resources`;
    return fetch(url, { headers });
  },

  // Get resource by ID
  getResourceById: async (id) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    return fetch(`${API_BASE}/api/resources/${id}`, { headers });
  },

  // Create new resource
  createResource: async (resourceData) => {
    const token = localStorage.getItem('accessToken');
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
    return fetch(`${API_BASE}/api/resources`, {
      method: 'POST',
      headers,
      body: JSON.stringify(resourceData)
    });
  },

  // Update resource
  updateResource: async (id, resourceData) => {
    const token = localStorage.getItem('accessToken');
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
    return fetch(`${API_BASE}/api/resources/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(resourceData)
    });
  },

  // Delete resource
  deleteResource: async (id) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    return fetch(`${API_BASE}/api/resources/${id}`, {
      method: 'DELETE',
      headers
    });
  },

  // Get all categories
  getCategories: async () => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    return fetch(`${API_BASE}/api/resources/categories`, { headers });
  },

  // Get all resource types
  getResourceTypes: async () => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    return fetch(`${API_BASE}/api/resources/types`, { headers });
  },

  // Upload file (placeholder)
  uploadFile: async (file) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    const formData = new FormData();
    formData.append('file', file);
    
    return fetch(`${API_BASE}/api/resources/upload`, {
      method: 'POST',
      headers,
      body: formData
    });
  }
};

// Approval Management API
export const approvalApi = {
  // Get pending approvals
  getPendingApprovals: async () => {
    console.log(' [API] Fetching pending approvals...');
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE}/api/approvals/pending`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      console.log(' [API] Pending approvals response:', data);
      return data;
    } catch (error) {
      console.error(' [API] Error fetching pending approvals:', error);
      throw error;
    }
  },

  // Get all approvals with filters
  getAllApprovals: async (filters = {}) => {
    console.log(' [API] Fetching all approvals with filters:', filters);
    try {
      const token = localStorage.getItem('accessToken');
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value);
        }
      });
      
      const url = queryParams.toString() 
        ? `${API_BASE}/api/approvals?${queryParams}` 
        : `${API_BASE}/api/approvals`;
        
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      console.log(' [API] All approvals response:', data);
      return data;
    } catch (error) {
      console.error(' [API] Error fetching all approvals:', error);
      throw error;
    }
  },

  // Get approval statistics
  getApprovalStats: async () => {
    console.log(' [API] Fetching approval statistics...');
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE}/api/approvals/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      console.log(' [API] Approval stats response:', data);
      return data;
    } catch (error) {
      console.error(' [API] Error fetching approval stats:', error);
      throw error;
    }
  },

  // Create approval request
  createApprovalRequest: async (requestData) => {
    console.log(' [API] Creating approval request:', requestData);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE}/api/approvals/request`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });
      const data = await response.json();
      console.log(' [API] Approval request created:', data);
      return data;
    } catch (error) {
      console.error(' [API] Error creating approval request:', error);
      throw error;
    }
  },

  // Process approval (approve/reject)
  processApproval: async (id, action, rejectionReason = null) => {
    console.log(' [API] Processing approval:', { id, action, rejectionReason });
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE}/api/approvals/${id}/process`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action,
          rejection_reason: rejectionReason
        })
      });
      const data = await response.json();
      console.log(' [API] Approval processed:', data);
      return data;
    } catch (error) {
      console.error(' [API] Error processing approval:', error);
      throw error;
    }
  },

  // Get approval history
  getApprovalHistory: async (id) => {
    console.log(' [API] Fetching approval history for:', id);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE}/api/approvals/${id}/history`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      console.log(' [API] Approval history response:', data);
      return data;
    } catch (error) {
      console.error(' [API] Error fetching approval history:', error);
      throw error;
    }
  },

  // Get user approval status
  getUserApprovalStatus: async (type, userId) => {
    console.log(' [API] Fetching user approval status:', { type, userId });
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE}/api/approvals/status/${type}/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      console.log(' [API] User approval status response:', data);
      return data;
    } catch (error) {
      console.error(' [API] Error fetching user approval status:', error);
      throw error;
    }
  }
};

export const studyMaterialApi = {
  // Get all study materials with optional filters
  getStudyMaterials: async (filters = {}) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, value);
      }
    });
    
    const url = queryParams.toString() ? `${API_BASE}/api/study-materials?${queryParams}` : `${API_BASE}/api/study-materials`;
    return fetch(url, { headers });
  },

  // Get study material by ID
  getStudyMaterialById: async (id) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    return fetch(`${API_BASE}/api/study-materials/${id}`, { headers });
  },

  // Get my study materials (for authenticated lecturer)
  getMyStudyMaterials: async () => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    return fetch(`${API_BASE}/api/study-materials/my/materials`, { headers });
  },

  // Create new study material
  createStudyMaterial: async (materialData) => {
    const token = localStorage.getItem('accessToken');
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
    return fetch(`${API_BASE}/api/study-materials`, {
      method: 'POST',
      headers,
      body: JSON.stringify(materialData)
    });
  },

  // Update study material
  updateStudyMaterial: async (id, materialData) => {
    const token = localStorage.getItem('accessToken');
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
    return fetch(`${API_BASE}/api/study-materials/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(materialData)
    });
  },

  // Delete study material
  deleteStudyMaterial: async (id) => {
    const token = localStorage.getItem('accessToken');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
    return fetch(`${API_BASE}/api/study-materials/${id}`, {
      method: 'DELETE',
      headers
    });
  }
};