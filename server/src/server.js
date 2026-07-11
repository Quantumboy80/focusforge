/**
 * server.js — FocusForge entry point
 *
 * Boot order matters:
 *  1. Connect MongoDB (models must be registered before workers use them)
 *  2. Create HTTP server + Socket.io
 *  3. Init plan worker (needs io reference)
 *  4. Start crons
 *  5. Listen
 */
 
require('dotenv').config();
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
 
// ── Models (must be required before any worker loads them via mongoose.model())
require('./models/DailyPlan');
require('./models/Goal');
require('./models/StudySession');
require('./models/Streak');
require('./models/User');
// Add WeeklyReport etc. here as you build them

const app = require('./app');
 
// ── Workers + crons
const { initPlanWorker } = require('./workers/planGenerator.worker');
const { startDailyPlanCron } = require('./cron/dailyPlanCron');
 
const PORT = process.env.PORT || 5000;
 
async function bootstrap() {
  // 1. MongoDB
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('⚠️ MongoDB connection failed. Running server in offline-mock mode:', err.message);
  }
 
  // 2. HTTP + Socket.io
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  });
 
  // Emit updated count to all connected sockets
  const emitActiveCount = () => {
    io.emit('presence:activeCount', io.sockets.sockets.size || 0);
  };

  // Users join their private room on connect
  io.on('connection', (socket) => {
    const userId = socket.handshake.auth?.userId;
    if (userId) {
      socket.join(`user:${userId}`);
      console.log(`🔌 Socket connected: user=${userId} socket=${socket.id}`);
    }
    emitActiveCount();
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
      emitActiveCount();
    });
  });
 
  // Attach io to app so controllers can emit events if needed
  app.set('io', io);
 
  // 3. Plan worker (needs io to emit plan:ready events)
  initPlanWorker(io);
 
  // 4. Crons
  startDailyPlanCron();
 
  // 5. Listen
  server.listen(PORT, () => {
    console.log(`🚀 FocusForge server running on port ${PORT}`);
  });
 
  // Graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('SIGTERM received — shutting down gracefully');
    await mongoose.disconnect();
    server.close(() => process.exit(0));
  });
}
 
bootstrap().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
