const express = require('express');
const router = express.Router();
const Anomaly = require('../models/Anomaly');
const { authenticateUser, requireManager } = require('./auth');

// GET /api/anomalies - Retrieve all anomalies
router.get('/', authenticateUser, async (req, res) => {
  try {
    const anomalies = await Anomaly.find({}).sort({ createdAt: -1 });
    res.json(anomalies);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving anomalies', error: error.message });
  }
});

// POST /api/anomalies/:id/resolve - Mark anomaly resolved (Manager/Admin only)
router.post('/:id/resolve', authenticateUser, requireManager, async (req, res) => {
  try {
    const anomaly = await Anomaly.findById(req.params.id);
    if (!anomaly) {
      return res.status(404).json({ message: 'Anomaly not found' });
    }
    
    anomaly.resolved = true;
    await anomaly.save();
    
    res.json({ message: 'Anomaly marked as resolved successfully.', anomaly });
  } catch (error) {
    res.status(500).json({ message: 'Error resolving anomaly', error: error.message });
  }
});

module.exports = router;
