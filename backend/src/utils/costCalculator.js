const User = require('../models/User');
const CostRule = require('../models/CostRule');

const DEFAULT_EXTERNAL_RATE = 1200; // Hourly rate in INR for non-internal attendees

async function calculateMeetingCost(meeting) {
  try {
    const { attendees, durationMinutes } = meeting;
    if (!attendees || attendees.length === 0 || !durationMinutes) {
      return 0;
    }

    // Get unique attendee emails
    const emails = attendees.map(a => a.email.toLowerCase());

    // Fetch all matching users in database
    const users = await User.find({ email: { $in: emails } });
    const userMap = new Map();
    users.forEach(u => {
      userMap.set(u.email.toLowerCase(), u);
    });

    // Fetch all cost rules
    const costRules = await CostRule.find({});
    const ruleMap = new Map();
    costRules.forEach(r => {
      ruleMap.set(r.role.toLowerCase(), r.hourlyRate);
    });

    let totalCost = 0;
    const durationHours = durationMinutes / 60;

    for (const attendee of attendees) {
      const email = attendee.email.toLowerCase();
      const user = userMap.get(email);
      let hourlyRate = DEFAULT_EXTERNAL_RATE;

      if (user) {
        // User exists in our DB, find their role's rate
        const role = user.role || 'Employee';
        // Map common titles if rules are role-based
        let lookupKey = role.toLowerCase();
        
        // If they have a specific department role, let's map it or fall back
        // In our dashboard settings, Admin configures rate by role: Admin, Manager, Employee,
        // or finer roles like "Software Engineer", etc.
        // Let's first search by user.role (e.g. 'Software Engineer', 'Project Manager', etc.)
        if (ruleMap.has(lookupKey)) {
          hourlyRate = ruleMap.get(lookupKey);
        } else {
          // Check standard fallbacks based on role
          const genericRole = user.role === 'Admin' ? 'project manager' : 'software engineer';
          if (ruleMap.has(genericRole)) {
            hourlyRate = ruleMap.get(genericRole);
          } else {
            hourlyRate = 1000; // Hard fallback for internal users
          }
        }
      } else {
        // Attendee is external
        hourlyRate = DEFAULT_EXTERNAL_RATE;
      }

      totalCost += hourlyRate * durationHours;
    }

    return Math.round(totalCost);
  } catch (error) {
    console.error('[CostCalculator] Error calculating meeting cost:', error);
    return 0;
  }
}

module.exports = {
  calculateMeetingCost,
  DEFAULT_EXTERNAL_RATE
};
