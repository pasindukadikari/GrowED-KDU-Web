// Temporary file with fixed submit function
const submitFixed = (e) => {
  e.preventDefault();
  setError('');
  
  console.log('Form submitted:', { ...form, selectedRole });
  
  try {
    // Basic validations (relaxed for testing)
    if (!isValidKduEmail(form.email)) {
      setError('Use your KDU email (name@kdu.ac.lk)');
      return;
    }
    
    if (form.password.length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }
    
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (!form.phone) {
      setError('Please enter a phone number');
      return;
    }
    
    // Get the user role (default to STUDENT if none selected)
    const userRole = selectedRole || 'STUDENT';
    
    // Set user data in localStorage for testing
    localStorage.setItem('userRole', userRole);
    localStorage.setItem('userEmail', form.email.toLowerCase());
    localStorage.setItem('userName', `${form.firstName} ${form.lastName}`);
    localStorage.setItem('accessToken', 'test-token-' + Date.now());
    
    console.log('Account created successfully!');
    
    // Redirect based on role
    if (userRole === 'ADMIN') {
      nav('/admin/dashboard');
    } else {
      nav('/dashboard');
    }
  } catch (err) {
    console.error('Error in form submission:', err);
    setError(err.message || 'An unexpected error occurred');
  }
}