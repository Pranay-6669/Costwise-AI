const mongoose = require('mongoose');

const MeetingSchema = new mongoose.Schema({
  googleEventId: { type: String, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  organizer: { type: String, required: true },
  attendees: [{
    email: { type: String, required: true },
    name: { type: String }
  }],
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  durationMinutes: { type: Number, required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
  attribution: {
    confidence: { type: Number, default: 0 },
    reasoning: { type: String },
    status: { type: String, enum: ['AUTOMATIC', 'MANUAL_REQUIRED', 'MANUAL_VERIFIED'], default: 'MANUAL_REQUIRED' }
  },
  calculatedCost: { type: Number, default: 0 },
  syncedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Meeting', MeetingSchema);
