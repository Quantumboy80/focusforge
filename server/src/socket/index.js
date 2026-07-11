import { Server } from 'socket.io';

export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Track active rooms for timers
  io.on('connection', (socket) => {
    console.log(`Socket client connected: ${socket.id}`);

    // Join user's personal updates channel
    socket.on('join_user_channel', (userId) => {
      socket.join(userId);
      console.log(`Socket ${socket.id} joined channel: ${userId}`);
    });

    // Pomodoro session sync channels
    socket.on('timer_status_change', (data) => {
      // Broadcast timer updates (tick, pause, resume) to other tabs of the user
      const { userId, timerState } = data;
      socket.to(userId).emit('timer_sync', timerState);
    });

    socket.on('disconnect', () => {
      console.log(`Socket client disconnected: ${socket.id}`);
    });
  });

  return io;
};
