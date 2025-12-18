// Authentication helper functions

// Get the current user's role from localStorage
export const getUserRole = () => {
  return localStorage.getItem('userRole') || null;
};

// Check if user has a specific role
export const hasRole = (role) => {
  const userRole = getUserRole();
  return userRole === role;
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!localStorage.getItem('accessToken');
};

// Get user info from localStorage
export const getUserInfo = () => {
  const savedUserData = localStorage.getItem('savedUserData');
  if (savedUserData) {
    return JSON.parse(savedUserData);
  }
  return {
    email: localStorage.getItem('userEmail'),
    role: getUserRole(),
    name: 'User'
  };
};

// Logout function
export const logout = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('savedUserData');
};

// Debug function to check role-based access
export const logUserRole = () => {
  console.log('Current user role:', getUserRole());
  console.log('Is authenticated:', isAuthenticated());
};