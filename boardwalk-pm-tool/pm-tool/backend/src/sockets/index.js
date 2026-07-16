const jwt = require('jsonwebtoken');
const User = require('../models/User');

let ioInstance = null;

function initSocket(io) {
  ioInstance = io;

  // Authenticate socket connections using the same JWT as the REST API
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('No token provided'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('User not found'));
      socket.userId = user._id.toString();
      next();
    } catch (err) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    // Every user gets a personal room for direct notifications
    socket.join(`user:${socket.userId}`);

    // Client asks to join a project room after opening a board
    socket.on('project:join', (projectId) => {
      socket.join(`project:${projectId}`);
    });

    socket.on('project:leave', (projectId) => {
      socket.leave(`project:${projectId}`);
    });

    socket.on('disconnect', () => {
      // no-op; rooms are cleaned up automatically
    });
  });
}

// Emit an event to everyone currently viewing a project board
function emitToProject(projectId, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`project:${projectId}`).emit(event, payload);
}

// Emit an event directly to one user (used for notifications), regardless of which board they're viewing
function emitToUser(userId, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
}

module.exports = { initSocket, emitToProject, emitToUser };
