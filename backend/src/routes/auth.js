const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'costwise-super-secret-key-987654321';

// Middleware to verify JWT token and inject user
const authenticateUser = async (req, res, next) => {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// Middleware to restrict access to Admins only
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'Admin') {
    return res.status(403).json({ message: 'Access denied. Administrator privileges required.' });
  }
  next();
};

// Middleware to restrict access to Admins or Managers
const requireManager = (req, res, next) => {
  if (!req.user || (req.user.role !== 'Admin' && req.user.role !== 'Manager')) {
    return res.status(403).json({ message: 'Access denied. Manager privileges required.' });
  }
  next();
};

// GET /api/auth/me - Get current user profile
router.get('/me', authenticateUser, (req, res) => {
  res.json({
    id: req.user._id,
    email: req.user.email,
    name: req.user.name,
    role: req.user.role,
    department: req.user.department,
    avatar: req.user.avatar
  });
});

// POST /api/auth/mock-login - Hackathon login simulation to switch roles instantly
router.post('/mock-login', async (req, res) => {
  const { email } = req.body;

  try {
    let user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      // If mock databases are empty or user not seeded, create a default admin
      user = new User({
        email: email.toLowerCase(),
        name: email.split('@')[0].toUpperCase(),
        role: 'Admin',
        department: 'Product Management',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      });
      await user.save();
    }

    // Generate JWT token valid for 24h
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    });

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
        avatar: user.avatar
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Mock login error', error: error.message });
  }
});

// POST /api/auth/logout - Clear auth token
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

// OAuth Callback Route Plugs
router.get('/google', (req, res) => {
  // Direct back to success redirect under local circumstances or mock callback
  res.status(501).json({ message: 'Redirecting to Google Auth Server. In dev/hackathon environment, please use mock-login for instantaneous role switching.' });
});

module.exports = {
  router,
  authenticateUser,
  requireAdmin,
  requireManager
};
