const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Meeting = require('../models/Meeting');
const { authenticateUser, requireAdmin, requireManager } = require('./auth');

// GET /api/projects - Get all projects with aggregated actual costs
router.get('/', authenticateUser, async (req, res) => {
  try {
    const projects = await Project.find({}).populate('ownerId', 'name email');

    // Aggregate costs for each project
    const aggregatedProjects = await Promise.all(projects.map(async (project) => {
      const meetings = await Meeting.find({ projectId: project._id });
      const actualSpend = meetings.reduce((sum, m) => sum + (m.calculatedCost || 0), 0);
      const hoursSpent = meetings.reduce((sum, m) => sum + ((m.durationMinutes || 0) / 60), 0);

      // Hide exact spend metadata if employee is viewing (Data Privacy Requirement)
      const hideCosts = req.user.role === 'Employee';

      return {
        _id: project._id,
        name: project.name,
        description: project.description,
        budget: hideCosts ? null : project.budget,
        actualSpend: hideCosts ? null : actualSpend,
        hoursSpent: Math.round(hoursSpent * 10) / 10,
        status: project.status,
        owner: project.ownerId ? { name: project.ownerId.name, email: project.ownerId.email } : null,
        createdAt: project.createdAt
      };
    }));

    res.json(aggregatedProjects);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving projects', error: error.message });
  }
});

// POST /api/projects - Create a new project (Admin only)
router.post('/', authenticateUser, requireAdmin, async (req, res) => {
  const { name, description, budget, status } = req.body;

  try {
    const existing = await Project.findOne({ name });
    if (existing) {
      return res.status(400).json({ message: 'A project with this name already exists' });
    }

    const project = new Project({
      name,
      description,
      budget: Number(budget),
      status: status || 'Active',
      ownerId: req.user._id
    });

    await project.save();
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Error creating project', error: error.message });
  }
});

// PUT /api/projects/:id - Edit project details (Admin/Manager)
router.put('/:id', authenticateUser, requireManager, async (req, res) => {
  const { name, description, budget, status } = req.body;

  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (name) project.name = name;
    if (description !== undefined) project.description = description;
    if (budget !== undefined) project.budget = Number(budget);
    if (status) project.status = status;

    await project.save();
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Error updating project', error: error.message });
  }
});

// DELETE /api/projects/:id - Delete project (Admin only)
router.post('/delete/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Set meetings attributed to this project back to null
    await Meeting.updateMany({ projectId: project._id }, { $set: { projectId: null } });
    await Project.findByIdAndDelete(project._id);

    res.json({ message: 'Project deleted successfully and linked meetings unlinked.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting project', error: error.message });
  }
});

module.exports = router;
