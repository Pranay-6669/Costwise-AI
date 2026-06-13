const mongoose = require('mongoose');

const AnomalySchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['UNATTRIBUTED_MEETING', 'BUDGET_EXCEEDED', 'MEETING_OVERLOAD', 'SPENDING_SPIKE'], 
    required: true 
  },
  severity: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
  description: { type: String, required: true },
  metadata: { type: mongoose.Schema.Types.Mixed }, // e.g. { projectId, meetingId, budget, cost }
  resolved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Anomaly', AnomalySchema);
