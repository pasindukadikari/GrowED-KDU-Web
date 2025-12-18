import User from '../models/User.js';

const adminController = {
  getStats: async (req, res) => {
    try {
      const stats = await User.getDashboardStats();
      res.json(stats);
    } catch (err) {
      console.error('Error fetching admin stats:', err);
      res.status(500).json({ error: 'Failed to fetch statistics' });
    }
  }
};

export default adminController;