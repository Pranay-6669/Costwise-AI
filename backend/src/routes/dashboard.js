const express = require('express');
const router = express.Router();
const Meeting = require('../models/Meeting');
const Project = require('../models/Project');
const User = require('../models/User');
const { authenticateUser } = require('./auth');

// GET /api/dashboard/summary - High level KPI cards data
router.get('/summary', authenticateUser, async (req, res) => {
  try {
    const isEmployee = req.user.role === 'Employee';

    // 1. Total meetings
    const meetingCount = await Meeting.countDocuments({});

    // 2. Unattributed meetings count
    const unattributedCount = await Meeting.countDocuments({ projectId: null });

    // 3. Active projects
    const activeProjects = await Project.countDocuments({ status: 'Active' });

    // 4. Calculate total spent (excluding Employee role for company-wide payroll)
    const meetings = await Meeting.find({ projectId: { $ne: null } });
    const totalSpent = meetings.reduce((sum, m) => sum + (m.calculatedCost || 0), 0);

    // Get project budgets sum
    const projects = await Project.find({});
    const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);

    if (isEmployee) {
      // Employees see aggregated project count and count of meetings they participated in
      const myMeetings = await Meeting.find({
        $or: [
          { organizer: req.user.email },
          { 'attendees.email': req.user.email }
        ]
      });
      const myHours = myMeetings.reduce((sum, m) => sum + (m.durationMinutes / 60), 0);

      return res.json({
        totalMeetings: myMeetings.length,
        unattributedMeetings: 0, // Unattributed meetings is an admin concern
        activeProjects,
        totalHoursSpent: Math.round(myHours * 10) / 10,
        isEmployee: true
      });
    }

    // Admins and Managers get the full corporate view
    const totalHours = await Meeting.find({});
    const hoursSpentSum = totalHours.reduce((sum, m) => sum + (m.durationMinutes / 60), 0);

    res.json({
      totalMeetings: meetingCount,
      unattributedMeetings: unattributedCount,
      activeProjects,
      totalSpent: totalSpent,
      totalBudget: totalBudget,
      totalHoursSpent: Math.round(hoursSpentSum),
      isEmployee: false
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving dashboard summary', error: error.message });
  }
});

// GET /api/dashboard/charts - Chart datasets formatted for Recharts
router.get('/charts', authenticateUser, async (req, res) => {
  try {
    const isEmployee = req.user.role === 'Employee';

    // 1. Fetch all projects and meetings
    const projects = await Project.find({});
    const meetings = await Meeting.find({}).populate('projectId');

    // Chart A: Project Cost Distribution
    const projectSpendMap = {};
    projects.forEach(p => {
      projectSpendMap[p._id.toString()] = {
        name: p.name,
        budget: p.budget,
        spent: 0
      };
    });

    meetings.forEach(m => {
      if (m.projectId) {
        const pId = m.projectId._id.toString();
        if (projectSpendMap[pId]) {
          projectSpendMap[pId].spent += m.calculatedCost || 0;
        }
      }
    });

    const projectCostData = Object.values(projectSpendMap);

    // Chart B: Department-wise spend
    // We lookup attendee departments by matching their emails in Users
    const users = await User.find({});
    const userDeptMap = {};
    users.forEach(u => {
      userDeptMap[u.email.toLowerCase()] = u.department || 'Engineering';
    });

    // Default rate mappings
    const hourlyRates = {
      'admin': 1500,
      'manager': 1300,
      'software engineer': 1000,
      'qa engineer': 800,
      'ui/ux designer': 900,
      'external': 1200
    };

    const departmentSpend = {};
    meetings.forEach(m => {
      const durationHours = m.durationMinutes / 60;
      m.attendees.forEach(a => {
        const email = a.email.toLowerCase();
        const dept = userDeptMap[email] || 'External / Clients';
        const user = users.find(u => u.email.toLowerCase() === email);
        let rate = hourlyRates.external;
        if (user) {
          rate = hourlyRates[user.role.toLowerCase()] || 1000;
        }
        const attendeeCost = rate * durationHours;
        departmentSpend[dept] = (departmentSpend[dept] || 0) + attendeeCost;
      });
    });

    const departmentCostData = Object.keys(departmentSpend).map(dept => ({
      name: dept,
      value: Math.round(departmentSpend[dept])
    }));

    // Chart C: Cost by employee role
    const roleSpend = {};
    meetings.forEach(m => {
      const durationHours = m.durationMinutes / 60;
      m.attendees.forEach(a => {
        const email = a.email.toLowerCase();
        const user = users.find(u => u.email.toLowerCase() === email);
        const role = user ? user.role : 'External Contractor';
        let rate = hourlyRates.external;
        if (user) {
          rate = hourlyRates[user.role.toLowerCase()] || 1000;
        }
        const cost = rate * durationHours;
        roleSpend[role] = (roleSpend[role] || 0) + cost;
      });
    });

    const roleCostData = Object.keys(roleSpend).map(role => ({
      name: role,
      value: Math.round(roleSpend[role])
    }));

    // Chart D: Daily cost trends (Last 14 days)
    const trendMap = {};
    for (let i = 13; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      trendMap[dateStr] = { date: dateStr, cost: 0, hours: 0 };
    }

    meetings.forEach(m => {
      const dateStr = new Date(m.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (trendMap[dateStr] !== undefined) {
        trendMap[dateStr].cost += m.calculatedCost || 0;
        trendMap[dateStr].hours += m.durationMinutes / 60;
      }
    });

    const trendData = Object.values(trendMap);

    // Data Privacy: If employee, hide role-specific pay details and aggregate/department details
    if (isEmployee) {
      return res.json({
        projectCosts: projectCostData.map(p => ({ name: p.name, spent: p.spent })), // Remove budgets
        departmentCosts: [], // Block department salary structures
        roleCosts: [], // Block role salary structures
        trends: trendData.map(t => ({ date: t.date, hours: t.hours })) // Trends only in hours, not INR
      });
    }

    res.json({
      projectCosts: projectCostData,
      departmentCosts: departmentCostData,
      roleCosts: roleCostData,
      trends: trendData
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving chart data', error: error.message });
  }
});

module.exports = router;
