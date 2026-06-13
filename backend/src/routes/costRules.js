const express = require('express');
const router = express.Router();
const CostRule = require('../models/CostRule');
const Meeting = require('../models/Meeting');
const { calculateMeetingCost } = require('../utils/costCalculator');
const { authenticateUser, requireAdmin } = require('./auth');

// GET /api/cost-rules - Get all cost rules (Admin only)
router.get('/', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const rules = await CostRule.find({}).sort({ role: 1 });
    res.json(rules);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving cost rules', error: error.message });
  }
});

// POST /api/cost-rules - Create or update a cost rule (Admin only)
router.post('/', authenticateUser, requireAdmin, async (req, res) => {
  const { role, hourlyRate } = req.body;

  if (!role || hourlyRate === undefined) {
    return res.status(400).json({ message: 'Role and hourlyRate are required' });
  }

  try {
    // Find and update, or create if new
    const rule = await CostRule.findOneAndUpdate(
      { role },
      { hourlyRate: Number(hourlyRate), updatedBy: req.user._id, updatedAt: Date.now() },
      { new: true, upsert: true }
    );

    // After updating a rule, recalculate all existing meetings costs!
    // This keeps past data accurate to rules.
    const meetings = await Meeting.find({});
    for (const meeting of meetings) {
      const newCost = await calculateMeetingCost(meeting);
      meeting.calculatedCost = newCost;
      await meeting.save();
    }

    res.json({ message: 'Cost rule updated successfully and historical costs re-evaluated.', rule });
  } catch (error) {
    res.status(500).json({ message: 'Error saving cost rule', error: error.message });
  }
});

module.exports = router;
