const jwt = require('jsonwebtoken');
const cookie = require('cookie');

const connectedUsers = new Map(); // userId -> socketId

const initializeSocket = (io) => {
  // Socket auth middleware
  io.use((socket, next) => {
    try {
      const cookies = cookie.parse(socket.handshake.headers.cookie || '');
      const token = cookies.jwt;
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id} | User: ${socket.userId}`);
    connectedUsers.set(socket.userId, socket.id);

    // Join personal room
    socket.join(`user:${socket.userId}`);

    // Admin joins admin room
    if (socket.userRole === 'admin') {
      socket.join('admin');
      console.log(`👑 Admin joined admin room`);
    }

    // Track order room
    socket.on('track:order', (orderId) => {
      socket.join(`order:${orderId}`);
    });

    socket.on('disconnect', () => {
      connectedUsers.delete(socket.userId);
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

// Emit order status update to user and admin
const emitOrderUpdate = (io, orderId, userId, status, data) => {
  io.to(`order:${orderId}`).emit('order:status_update', { orderId, status, ...data });
  io.to(`user:${userId}`).emit('order:status_update', { orderId, status, ...data });
  io.to('admin').emit('order:updated', { orderId, userId, status, ...data });
};

// Emit new order to admin
const emitNewOrder = (io, order) => {
  io.to('admin').emit('order:new', order);
};

module.exports = { initializeSocket, emitOrderUpdate, emitNewOrder, connectedUsers };
