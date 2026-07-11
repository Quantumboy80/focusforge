const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const passport = require('passport');
const configurePassport = require('./config/passport');
configurePassport();
const { errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const goalRoutes = require('./routes/goals');
const planRoutes = require('./routes/plans');
const sessionRoutes = require('./routes/sessions');
const streakRoutes = require('./routes/streaks');
const insightRoutes = require('./routes/insights');
const aiRoutes = require('./routes/ai');

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(passport.initialize());

// MongoDB connection status fallback middleware for offline/local demonstration
app.use((req, res, next) => {
  const mongoose = require('mongoose');
  if (mongoose.connection.readyState !== 1) {
    // Mock Goals GET request fallback
    if (req.method === 'GET' && req.path.startsWith('/api/goals')) {
      return res.json([
        { _id: 'mock-g-1', title: 'Master Data Structures & Algorithms', category: 'dsa', targetDate: new Date(Date.now() + 30 * 86400000), dailyMinutes: 45, isActive: true, topics: ['Trees', 'Graphs', 'DP'] },
        { _id: 'mock-g-2', title: 'Build FocusForge React App', category: 'dev', targetDate: new Date(Date.now() + 15 * 86400000), dailyMinutes: 60, isActive: true, topics: ['Websockets', 'State Management'] }
      ]);
    }
    // Mock Plans GET request fallback
    if (req.method === 'GET' && req.path.startsWith('/api/plans')) {
      return res.json({
        date: new Date().toISOString().split('T')[0],
        tasks: [
          { _id: 'mock-t-1', title: 'Revise Tree Traversals (Inorder, Preorder)', estimatedMins: 45, difficulty: 'medium', done: false },
          { _id: 'mock-t-2', title: 'Implement CSS Grid Layout on Home Page', estimatedMins: 60, difficulty: 'hard', done: true }
        ],
        aiRationale: 'Focused on tree concepts and CSS grid implementation.',
        totalMins: 105,
        completionPct: 50
      });
    }
    // Mock Streaks GET request fallback
    if (req.method === 'GET' && req.path.startsWith('/api/streaks')) {
      return res.json({ currentStreak: 5, longestStreak: 12, lastActiveDate: new Date().toISOString().split('T')[0] });
    }
  }
  next();
});


const { apiLimiter, authLimiter, aiLimiter } = require('./middleware/rateLimiter');

app.use('/api/auth', authRoutes);
app.use('/api/goals', apiLimiter, goalRoutes);
app.use('/api/plans', apiLimiter, planRoutes);
app.use('/api/sessions', apiLimiter, sessionRoutes);
app.use('/api/streaks', apiLimiter, streakRoutes);
app.use('/api/insights', apiLimiter, insightRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);

app.get('/status', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

app.use(errorHandler);

module.exports = app;
