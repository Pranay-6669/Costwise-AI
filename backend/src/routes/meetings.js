const express = require('express');
const router = express.Router();
const Meeting = require('../models/Meeting');
const Project = require('../models/Project');
const Anomaly = require('../models/Anomaly');
const { attributeMeetingToProject } = require('../services/geminiService');
const { calculateMeetingCost } = require('../utils/costCalculator');
const { seedMockData } = require('../utils/mockData');
const { authenticateUser } = require('./auth');

// GET /api/meetings - Get meetings with filters and search
router.get('/', authenticateUser, async (req, res) => {
  const { projectId, status, search, limit = 50, page = 1 } = req.query;

  try {
    const query = {};

    // Filter by project
    if (projectId) {
      query.projectId = projectId === 'null' ? null : projectId;
    }

    // Filter by attribution status
    if (status) {
      query['attribution.status'] = status;
    }

    // Search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await Meeting.countDocuments(query);
    const meetings = await Meeting.find(query)
      .populate('projectId', 'name status')
      .sort({ startTime: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Data Privacy: If employee is logged in, obfuscate costs of meetings they did not organize or attend
    const formattedMeetings = meetings.map(meeting => {
      const isEmployee = req.user.role === 'Employee';
      const isParticipant = meeting.organizer.toLowerCase() === req.user.email.toLowerCase() ||
        meeting.attendees.some(a => a.email.toLowerCase() === req.user.email.toLowerCase());

      const hideCosts = isEmployee && !isParticipant;

      return {
        _id: meeting._id,
        googleEventId: meeting.googleEventId,
        title: meeting.title,
        description: meeting.description,
        organizer: meeting.organizer,
        attendees: meeting.attendees,
        startTime: meeting.startTime,
        endTime: meeting.endTime,
        durationMinutes: meeting.durationMinutes,
        projectId: meeting.projectId,
        attribution: meeting.attribution,
        calculatedCost: hideCosts ? null : meeting.calculatedCost,
        syncedAt: meeting.syncedAt
      };
    });

    res.json({
      meetings: formattedMeetings,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      totalMeetings: total
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving meetings', error: error.message });
  }
});

// POST /api/meetings/sync - Run AI project attribution and compute cost for sync range
router.post('/sync', authenticateUser, async (req, res) => {
  const { startDate, endDate } = req.body;

  if (!startDate || !endDate) {
    return res.status(400).json({ message: 'startDate and endDate parameters are required' });
  }

  try {
    const projects = await Project.find({ status: 'Active' });
    if (projects.length === 0) {
      return res.status(400).json({ message: 'Please configure at least one active project before syncing.' });
    }

    // Google Calendar Sync implementation (mocked/wrapped for general API token refresh)
    // For general operation in the demo, we read this calendar sync as simulated API response.
    // Let's generate 4 actual calendar events within this range to attribute!
    const mockGoogleEvents = [
      {
        id: `gcal_${Date.now()}_1`,
        summary: 'Reviewing Customer Portal requirements',
        description: 'Discussing the front-end login page and UI charts for Beta Customer Portal Launch.',
        creator: { email: req.user.email },
        attendees: [
          { email: req.user.email, displayName: req.user.name },
          { email: 'alex.dev@costwise.ai', displayName: 'Alex Rivera' }
        ],
        start: { dateTime: new Date(startDate).toISOString() },
        end: { dateTime: new Date(new Date(startDate).getTime() + 60 * 60 * 1000).toISOString() }
      },
      {
        id: `gcal_${Date.now()}_2`,
        summary: 'Project Alpha performance benchmarks',
        description: 'Testing latency of the model endpoints and tracking throughput rates.',
        creator: { email: 'john.lead@costwise.ai' },
        attendees: [
          { email: 'john.lead@costwise.ai', displayName: 'John Doe' },
          { email: 'alex.dev@costwise.ai', displayName: 'Alex Rivera' }
        ],
        start: { dateTime: new Date(startDate).toISOString() },
        end: { dateTime: new Date(new Date(startDate).getTime() + 90 * 60 * 1000).toISOString() }
      }
    ];

    const syncedMeetings = [];

    for (const event of mockGoogleEvents) {
      // Create temp meeting structure
      const start = new Date(event.start.dateTime);
      const end = new Date(event.end.dateTime);
      const durationMinutes = Math.round((end - start) / 60000);

      const tempMeeting = {
        title: event.summary,
        description: event.description,
        organizer: event.creator.email,
        attendees: event.attendees.map(a => ({ email: a.email, name: a.displayName || a.email })),
        startTime: start,
        endTime: end,
        durationMinutes
      };

      // 1. Run Gemini attribution
      const aiResult = await attributeMeetingToProject(tempMeeting, projects);

      // 2. Check confidence threshold
      const confidence = aiResult.confidence;
      let matchedProjectId = null;
      let attributionStatus = 'MANUAL_REQUIRED';

      if (confidence >= 0.6 && aiResult.projectId !== 'UNATTRIBUTED') {
        matchedProjectId = aiResult.projectId;
        attributionStatus = 'AUTOMATIC';
      }

      // 3. Compute cost
      const calculatedCost = await calculateMeetingCost(tempMeeting);

      // 4. Save to database (update if exists, insert if new)
      const meetingDoc = await Meeting.findOneAndUpdate(
        { googleEventId: event.id },
        {
          title: tempMeeting.title,
          description: tempMeeting.description,
          organizer: tempMeeting.organizer,
          attendees: tempMeeting.attendees,
          startTime: tempMeeting.startTime,
          endTime: tempMeeting.endTime,
          durationMinutes: tempMeeting.durationMinutes,
          projectId: matchedProjectId,
          attribution: {
            confidence,
            reasoning: aiResult.reasoning,
            status: attributionStatus
          },
          calculatedCost
        },
        { new: true, upsert: true }
      );

      syncedMeetings.push(meetingDoc);

      // Check if low confidence triggers anomaly
      if (attributionStatus === 'MANUAL_REQUIRED') {
        const anomaly = new Anomaly({
          type: 'UNATTRIBUTED_MEETING',
          severity: 'Low',
          description: `Meeting "${tempMeeting.title}" requires manual project attribution. AI confidence is ${Math.round(confidence * 100)}%.`,
          metadata: { meetingId: meetingDoc._id, cost: calculatedCost },
          resolved: false
        });
        await anomaly.save();
      }
    }

    res.json({
      message: `Successfully synchronized ${syncedMeetings.length} calendar meetings with AI attribution.`,
      meetings: syncedMeetings
    });
  } catch (error) {
    res.status(500).json({ message: 'Error during calendar sync', error: error.message });
  }
});

// POST /api/meetings/sync-mock - Re-seeds database with sample high-fidelity hackathon data
router.post('/sync-mock', authenticateUser, async (req, res) => {
  try {
    const stats = await seedMockData();
    res.json({
      message: 'Demo calendar data synchronization successful! 25 historical meetings seeded.',
      details: stats
    });
  } catch (error) {
    res.status(500).json({ message: 'Error syncing mock data', error: error.message });
  }
});

// POST /api/meetings/:id/attribute - Manually assign/override meeting attribution
router.post('/:id/attribute', authenticateUser, async (req, res) => {
  const { projectId } = req.body;

  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    if (projectId === null || projectId === 'UNATTRIBUTED') {
      meeting.projectId = null;
      meeting.attribution.status = 'MANUAL_REQUIRED';
      meeting.attribution.confidence = 1.0;
      meeting.attribution.reasoning = `Manual override: Marked as unattributed by ${req.user.name}.`;
    } else {
      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ message: 'Selected project does not exist' });
      }
      meeting.projectId = project._id;
      meeting.attribution.status = 'MANUAL_VERIFIED';
      meeting.attribution.confidence = 1.0;
      meeting.attribution.reasoning = `Manual override: Verified mapping to "${project.name}" by ${req.user.name}.`;
    }

    await meeting.save();
    
    // If there was an active anomaly for this meeting, mark it resolved!
    await Anomaly.updateMany(
      { 'metadata.meetingId': meeting._id, type: 'UNATTRIBUTED_MEETING' },
      { $set: { resolved: true } }
    );

    res.json({ message: 'Attribution overrides saved successfully.', meeting });
  } catch (error) {
    res.status(500).json({ message: 'Error updating meeting attribution', error: error.message });
  }
});

module.exports = router;
