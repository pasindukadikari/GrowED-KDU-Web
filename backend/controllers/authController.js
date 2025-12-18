import User from '../models/User.js';

const authController = {
  validateEmail: async (req, res) => {
    try {
      const { email } = req.params;
      const result = await User.validateEmail(email);
      res.json(result);
    } catch (err) {
      console.error('❌ Email validation error:', err);
      res.status(500).json({ error: 'Email validation failed' });
    }
  },

  checkEmail: async (req, res) => {
    try {
      const { email } = req.body;
      const result = await User.checkEmail(email);
      res.json(result);
    } catch (err) {
      console.error('❌ Email check error:', err);
      res.status(500).json({ 
        error: 'Unable to check email', 
        message: 'Database connection issue. Please try again.',
        details: err.message 
      });
    }
  },

  register: async (req, res) => {
    try {
      const result = await User.register(req.body);
      res.status(201).json(result);
    } catch (err) {
      console.error('Registration error:', err);
      res.status(500).json({ error: 'Registration failed', details: err.message });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      const result = await User.login(email, password);
      console.log('✅ Login successful, sending response:', result);
      res.status(200).json(result);
    } catch (err) {
      console.error('❌ Login error:', err.message);
      res.status(401).json({ error: 'Invalid email or password', message: err.message });
    }
  }
};

export default authController;