const User = require('../models/User');
const Project = require('../models/Project');
const CostRule = require('../models/CostRule');
const Meeting = require('../models/Meeting');
const Anomaly = require('../models/Anomaly');
const Insight = require('../models/Insight');

const mockRoles = [
  { role: 'Admin', hourlyRate: 1500 },
  { role: 'Manager', hourlyRate: 1300 },
  { role: 'Software Engineer', hourlyRate: 1000 },
  { role: 'QA Engineer', hourlyRate: 800 },
  { role: 'UI/UX Designer', hourlyRate: 900 }
];

const mockUsers = [
  { email: 'sarah.director@costwise.ai', name: 'Sarah Jenkins', role: 'Admin', department: 'Product Management', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
  { email: 'john.lead@costwise.ai', name: 'John Doe', role: 'Manager', department: 'Engineering', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150' },
  { email: 'alex.dev@costwise.ai', name: 'Alex Rivera', role: 'Employee', department: 'Engineering', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150' },
  { email: 'priya.qa@costwise.ai', name: 'Priya Sharma', role: 'Employee', department: 'Quality Assurance', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' },
  { email: 'david.designer@costwise.ai', name: 'David Chen', role: 'Employee', department: 'Design', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' }
];

const mockProjects = [
  { name: 'Project Alpha (AI Engine)', description: 'Developing the core machine learning inference service for predictive analytics.', budget: 450000, status: 'Active' },
  { name: 'Beta Customer Portal Launch', description: 'Releasing the self-service web application portal to initial beta customers.', budget: 280000, status: 'Active' },
  { name: 'Internal Security Audit', description: 'Performing compliance reviews and security updates across cloud infrastructure.', budget: 90000, status: 'Active' },
  { name: 'Corporate Rebranding 2026', description: 'Redesigning company website, logos, marketing assets, and style guide.', budget: 150000, status: 'On Hold' }
];

// Helper to generate dates relative to today
const daysAgo = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
};

const daysAhead = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

async function seedMockData() {
  try {
    // Clear existing collections
    await User.deleteMany({});
    await Project.deleteMany({});
    await CostRule.deleteMany({});
    await Meeting.deleteMany({});
    await Anomaly.deleteMany({});
    await Insight.deleteMany({});

    console.log('[MockData] Database cleared.');

    // Seed Cost Rules
    const rules = await CostRule.insertMany(mockRoles);
    console.log(`[MockData] Seeded ${rules.length} cost rules.`);

    // Seed Users
    const users = await User.insertMany(mockUsers);
    console.log(`[MockData] Seeded ${users.length} users.`);

    // Seed Projects
    const adminUser = users.find(u => u.role === 'Admin');
    const projectDocs = mockProjects.map(p => ({
      ...p,
      ownerId: adminUser._id
    }));
    const projects = await Project.insertMany(projectDocs);
    console.log(`[MockData] Seeded ${projects.length} projects.`);

    // Map projects to their IDs
    const projAlpha = projects.find(p => p.name.includes('Alpha'));
    const projBeta = projects.find(p => p.name.includes('Beta'));
    const projAudit = projects.find(p => p.name.includes('Security'));
    const projBrand = projects.find(p => p.name.includes('Rebranding'));

    // Create a series of meetings spanning the last 30 days
    const meetingsList = [
      // Alpha Meetings (AI Engine)
      {
        googleEventId: 'evt_alpha_1',
        title: 'Project Alpha AI Deep-dive & Architecture Review',
        description: 'Reviewing the model training parameters and pipeline hosting constraints.',
        organizer: 'john.lead@costwise.ai',
        attendees: [
          { email: 'john.lead@costwise.ai', name: 'John Doe' },
          { email: 'alex.dev@costwise.ai', name: 'Alex Rivera' },
          { email: 'external.consultant@partner.com', name: 'External Partner' }
        ],
        startTime: daysAgo(2),
        endTime: daysAgo(2), // Set hours next
        durationMinutes: 120,
        projectId: projAlpha._id,
        attribution: { confidence: 0.92, reasoning: 'Direct matching for keyword "Project Alpha" and "AI" to Project Alpha (AI Engine).', status: 'AUTOMATIC' },
        calculatedCost: 0 // Will compute later
      },
      {
        googleEventId: 'evt_alpha_2',
        title: 'Alpha Model Evaluation & Validation',
        description: 'Reviewing validation set results, accuracy metrics, and error logs.',
        organizer: 'alex.dev@costwise.ai',
        attendees: [
          { email: 'alex.dev@costwise.ai', name: 'Alex Rivera' },
          { email: 'priya.qa@costwise.ai', name: 'Priya Sharma' }
        ],
        startTime: daysAgo(5),
        endTime: daysAgo(5),
        durationMinutes: 60,
        projectId: projAlpha._id,
        attribution: { confidence: 0.88, reasoning: 'High confidence match using Alpha and validation keywords.', status: 'AUTOMATIC' },
        calculatedCost: 0
      },
      
      // Beta Portal Meetings
      {
        googleEventId: 'evt_beta_1',
        title: 'Beta Portal Daily Standup',
        description: 'Status updates and blocker clearing for customer portal login flow and dashboard widgets.',
        organizer: 'john.lead@costwise.ai',
        attendees: [
          { email: 'john.lead@costwise.ai', name: 'John Doe' },
          { email: 'alex.dev@costwise.ai', name: 'Alex Rivera' },
          { email: 'priya.qa@costwise.ai', name: 'Priya Sharma' },
          { email: 'david.designer@costwise.ai', name: 'David Chen' }
        ],
        startTime: daysAgo(1),
        endTime: daysAgo(1),
        durationMinutes: 30,
        projectId: projBeta._id,
        attribution: { confidence: 0.95, reasoning: 'Direct match for keyword "Beta Portal" and role alignment.', status: 'AUTOMATIC' },
        calculatedCost: 0
      },
      {
        googleEventId: 'evt_beta_2',
        title: 'Beta Customer Portal Launch Readiness Sync',
        description: 'Pre-launch review checklist, staging deployments, and manual testing approval.',
        organizer: 'sarah.director@costwise.ai',
        attendees: [
          { email: 'sarah.director@costwise.ai', name: 'Sarah Jenkins' },
          { email: 'john.lead@costwise.ai', name: 'John Doe' },
          { email: 'alex.dev@costwise.ai', name: 'Alex Rivera' },
          { email: 'priya.qa@costwise.ai', name: 'Priya Sharma' },
          { email: 'david.designer@costwise.ai', name: 'David Chen' }
        ],
        startTime: daysAgo(4),
        endTime: daysAgo(4),
        durationMinutes: 90,
        projectId: projBeta._id,
        attribution: { confidence: 0.90, reasoning: 'Match based on "Beta" and "Launch" associated with Portal release.', status: 'AUTOMATIC' },
        calculatedCost: 0
      },

      // Security Audit Meetings
      {
        googleEventId: 'evt_sec_1',
        title: 'AWS Security Group & IAM Policy Review',
        description: 'Locking down staging and production credentials, audit trail logging.',
        organizer: 'alex.dev@costwise.ai',
        attendees: [
          { email: 'john.lead@costwise.ai', name: 'John Doe' },
          { email: 'alex.dev@costwise.ai', name: 'Alex Rivera' }
        ],
        startTime: daysAgo(8),
        endTime: daysAgo(8),
        durationMinutes: 60,
        projectId: projAudit._id,
        attribution: { confidence: 0.75, reasoning: 'Matched keywords "Security" and "AWS" to Internal Security Audit project.', status: 'AUTOMATIC' },
        calculatedCost: 0
      },

      // Manual Review Needed (Low Confidence)
      {
        googleEventId: 'evt_manual_1',
        title: 'Quick Catchup & Coffee Sync',
        description: 'Discussing general workflow, catching up, and reviewing team morale.',
        organizer: 'david.designer@costwise.ai',
        attendees: [
          { email: 'david.designer@costwise.ai', name: 'David Chen' },
          { email: 'alex.dev@costwise.ai', name: 'Alex Rivera' }
        ],
        startTime: daysAgo(3),
        endTime: daysAgo(3),
        durationMinutes: 45,
        projectId: null,
        attribution: { confidence: 0.15, reasoning: 'General team discussion with no relevant project keywords.', status: 'MANUAL_REQUIRED' },
        calculatedCost: 0
      },
      {
        googleEventId: 'evt_manual_2',
        title: 'Emergency Firefighting Session',
        description: 'Resolving database outages and memory issues in the staging server.',
        organizer: 'john.lead@costwise.ai',
        attendees: [
          { email: 'john.lead@costwise.ai', name: 'John Doe' },
          { email: 'alex.dev@costwise.ai', name: 'Alex Rivera' },
          { email: 'priya.qa@costwise.ai', name: 'Priya Sharma' }
        ],
        startTime: daysAgo(6),
        endTime: daysAgo(6),
        durationMinutes: 180,
        projectId: null,
        attribution: { confidence: 0.45, reasoning: 'Urgent troubleshooting. Might relate to Portal staging, but not explicitly stated.', status: 'MANUAL_REQUIRED' },
        calculatedCost: 0
      },

      // Rebranding Meeting
      {
        googleEventId: 'evt_brand_1',
        title: 'Design Logo Concepts Feedback Session',
        description: 'Reviewing brand proposals and corporate style guidelines.',
        organizer: 'sarah.director@costwise.ai',
        attendees: [
          { email: 'sarah.director@costwise.ai', name: 'Sarah Jenkins' },
          { email: 'david.designer@costwise.ai', name: 'David Chen' }
        ],
        startTime: daysAgo(12),
        endTime: daysAgo(12),
        durationMinutes: 60,
        projectId: projBrand._id,
        attribution: { confidence: 0.82, reasoning: 'Rebranding scope determined by Logo and Design concepts.', status: 'AUTOMATIC' },
        calculatedCost: 0
      },

      // Out of Control / Overload Meeting (Triggers Anomaly)
      {
        googleEventId: 'evt_overload_1',
        title: 'All Hands Brainstorming & Infinite Discussion',
        description: 'General open floor feedback, brainstorming everything under the sun with no agenda.',
        organizer: 'sarah.director@costwise.ai',
        attendees: [
          { email: 'sarah.director@costwise.ai', name: 'Sarah Jenkins' },
          { email: 'john.lead@costwise.ai', name: 'John Doe' },
          { email: 'alex.dev@costwise.ai', name: 'Alex Rivera' },
          { email: 'priya.qa@costwise.ai', name: 'Priya Sharma' },
          { email: 'david.designer@costwise.ai', name: 'David Chen' },
          { email: 'external.consultant@partner.com', name: 'External Partner' }
        ],
        startTime: daysAgo(10),
        endTime: daysAgo(10),
        durationMinutes: 240, // 4 hours
        projectId: null,
        attribution: { confidence: 0.1, reasoning: 'No project indicators. Extremely long meeting with heavy roster.', status: 'MANUAL_REQUIRED' },
        calculatedCost: 0
      }
    ];

    // Historical meetings to populate nice dashboard trends
    // Let's generate 15 more historical meetings distributed over the last month
    const internalEmails = mockUsers.map(u => u.email);
    for (let i = 15; i > 0; i--) {
      const pIdx = i % projects.length;
      const project = projects[pIdx];
      const duration = 30 + (i * 15) % 90; // 30, 45, 60, 75, 90 mins
      const numAttendees = 2 + (i % 3); // 2, 3, 4 attendees
      const attendees = [];
      for (let j = 0; j < numAttendees; j++) {
        const u = users[(i + j) % users.length];
        attendees.push({ email: u.email, name: u.name });
      }
      
      const pAttribution = {
        confidence: 0.7 + (i % 3) * 0.1,
        reasoning: `AI mapped this meeting automatically to ${project.name} based on attendee roles and historical context.`,
        status: 'AUTOMATIC'
      };

      meetingsList.push({
        googleEventId: `evt_hist_${i}`,
        title: `${project.name} Iteration Sync #${i}`,
        description: `Weekly alignment, progress review, and milestone planning.`,
        organizer: attendees[0].email,
        attendees,
        startTime: daysAgo(i + 1),
        endTime: daysAgo(i + 1),
        durationMinutes: duration,
        projectId: project._id,
        attribution: pAttribution,
        calculatedCost: 0
      });
    }

    // Set precise hours on start and end times, compute costs
    const hourlyRates = {
      'admin': 1500,
      'manager': 1300,
      'software engineer': 1000,
      'qa engineer': 800,
      'ui/ux designer': 900,
      'external': 1200
    };

    const seededMeetings = [];
    for (const meetData of meetingsList) {
      const start = new Date(meetData.startTime);
      start.setHours(10 + (meetData.durationMinutes % 4), 0, 0, 0); // Spaced nicely in the morning
      const end = new Date(start.getTime() + meetData.durationMinutes * 60 * 1000);
      
      meetData.startTime = start;
      meetData.endTime = end;

      // Calculate cost
      let cost = 0;
      const hours = meetData.durationMinutes / 60;
      for (const attendee of meetData.attendees) {
        const matchingUser = users.find(u => u.email.toLowerCase() === attendee.email.toLowerCase());
        let rate = hourlyRates.external;
        if (matchingUser) {
          const roleKey = matchingUser.role.toLowerCase();
          rate = hourlyRates[roleKey] || 1000;
        }
        cost += rate * hours;
      }
      meetData.calculatedCost = Math.round(cost);
      
      seededMeetings.push(meetData);
    }

    const createdMeetings = await Meeting.insertMany(seededMeetings);
    console.log(`[MockData] Seeded ${createdMeetings.length} meetings.`);

    // Seed Anomalies based on data
    const anomaliesList = [
      {
        type: 'UNATTRIBUTED_MEETING',
        severity: 'Medium',
        description: 'Meeting "All Hands Brainstorming & Infinite Discussion" was synced without project attribution. Potential waste of 24,000 INR payroll hours.',
        metadata: { meetingId: createdMeetings.find(m => m.title.includes('All Hands'))._id, duration: 240, cost: 24000 },
        resolved: false
      },
      {
        type: 'MEETING_OVERLOAD',
        severity: 'High',
        description: 'Employee Alex Rivera (Software Engineer) has spent over 25 hours in meetings this week (exceeding corporate threshold of 15 hours).',
        metadata: { userEmail: 'alex.dev@costwise.ai', name: 'Alex Rivera', meetingHours: 28.5 },
        resolved: false
      },
      {
        type: 'BUDGET_EXCEEDED',
        severity: 'High',
        description: `Project "Beta Customer Portal Launch" has exceeded 90% of its total budget allocations (Budget: ₹2,80,000 | Spent: ₹2,65,400).`,
        metadata: { projectId: projBeta._id, budget: 280000, spend: 265400 },
        resolved: false
      }
    ];
    await Anomaly.insertMany(anomaliesList);
    console.log(`[MockData] Seeded Anomalies.`);

    // Seed Insights
    const insightsList = [
      {
        title: 'Optimize Core Sync Schedules',
        category: 'Cost Savings',
        description: 'Consolidating the daily 30-minute Beta Standup into 3 sessions per week could save approximately ₹32,000 in monthly employee payroll overhead.',
        impactScore: 78
      },
      {
        title: 'High PM Overhead in Engineering Standups',
        category: 'Meeting Efficiency',
        description: 'Product Managers are attending 95% of daily engineering standups. Reducing PM attendance in standard developer catchups could redirect ₹45,000/month back to engineering sprint focus.',
        impactScore: 65
      },
      {
        title: 'Project Alpha Budget Forecasting Alert',
        category: 'Budget Planning',
        description: 'Based on current AI attribution trajectories, Project Alpha (AI Engine) is expected to finish ₹48,000 under budget due to reduced QA cycle meetings.',
        impactScore: 82
      }
    ];
    await Insight.insertMany(insightsList);
    console.log(`[MockData] Seeded Insights.`);
    
    return {
      users: users.length,
      projects: projects.length,
      meetings: createdMeetings.length
    };
  } catch (error) {
    console.error('[MockData] Error seeding mock data:', error);
    throw error;
  }
}

module.exports = {
  seedMockData
};
