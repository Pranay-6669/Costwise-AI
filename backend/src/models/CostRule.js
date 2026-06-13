const mongoose = require('mongoose');

const CostRuleSchema = new mongoose.Schema({
  role: { type: String, required: true, unique: true }, // e.g., 'Software Engineer'
  hourlyRate: { type: Number, required: true }, // In INR (e.g., 1000)
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CostRule', CostRuleSchema);
