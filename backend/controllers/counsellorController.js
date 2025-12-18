import Counsellor from '../models/Counsellor.js';

const counsellorController = {
  getAll: async (req, res) => {
    try {
      const counsellors = await Counsellor.getAll();
      res.json(counsellors);
    } catch (err) {
      console.error('Error fetching counsellors:', err);
      res.status(500).json({ error: 'Failed to fetch counsellors' });
    }
  },

  getAppointments: async (req, res) => {
    try {
      const { counsellorId } = req.params;
      const appointments = await Counsellor.getAppointments(counsellorId);
      res.json(appointments);
    } catch (err) {
      console.error('Error fetching appointments:', err);
      res.status(500).json({ error: 'Failed to fetch appointments' });
    }
  },

  getStats: async (req, res) => {
    try {
      const { counsellorId } = req.params;
      const stats = await Counsellor.getStats(counsellorId);
      res.json(stats);
    } catch (err) {
      console.error('Error fetching counsellor stats:', err);
      res.status(500).json({ error: 'Failed to fetch statistics' });
    }
  }
};

export default counsellorController;