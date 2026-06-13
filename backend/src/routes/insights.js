const express = require('express');
const router = express.Router();
const Insight = require('../models/Insight');
const { authenticateUser } = require('./auth');

// GET /api/insights - Retrieve system generated cost insights
router.get('/', authenticateUser, async (req, res) => {
  try {
    const insights = await Insight.find({}).sort({ createdAt: -1 });
    res.json(insights);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving insights', error: error.message });
  }
});

module.exports = router;
