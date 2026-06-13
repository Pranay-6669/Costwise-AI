const mongoose = require('mongoose');

const InsightSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, enum: ['Cost Savings', 'Meeting Efficiency', 'Budget Planning'], required: true },
  description: { type: String, required: true },
  impactScore: { type: Number, required: true }, // 1-100 scale
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Insight', InsightSchema);
