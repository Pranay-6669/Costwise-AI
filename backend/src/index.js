require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const { router: authRouter } = require('./routes/auth');
const projectsRouter = require('./routes/projects');
const costRulesRouter = require('./routes/costRules');
const meetingsRouter = require('./routes/meetings');
const dashboardRouter = require('./routes/dashboard');
const insightsRouter = require('./routes/insights');
const anomaliesRouter = require('./routes/anomalies');
const User = require('./models/User');
const { seedMockData } = require('./utils/mockData');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS with Credentials (for JWT cookie storage)
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(cookieParser());

// Database connection
connectDB().then(async () => {
  // Automatically check if DB needs initial mock data seeding
  try {
    const userCount = await User.countDocuments({});
    if (userCount === 0) {
      console.log('[Server] No users detected. Autopopulating mock calendar sync database for demo readiness...');
      await seedMockData();
    }
  } catch (err) {
    console.error('[Server] Failed check/seed of database initial data:', err);
  }
});

// Register API Routes
app.use('/api/auth', authRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/cost-rules', costRulesRouter);
app.use('/api/meetings', meetingsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/insights', insightsRouter);
app.use('/api/anomalies', anomaliesRouter);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong inside the server application!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

app.listen(PORT, () => {
  console.log(`[Server] CostWise AI Backend running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});
