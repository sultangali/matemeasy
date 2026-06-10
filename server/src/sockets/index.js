import { Server } from 'socket.io';
import { verifyAccessToken } from '../utils/tokens.js';
import { corsOrigins } from '../config/env.js';
import { logger } from '../config/logger.js';
import { registerBattleHandlers } from './battle.js';

export let io = null;

/** Attach Socket.io to the HTTP server with JWT-authenticated handshakes. */
export function initSockets(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: corsOrigins, credentials: true },
  });

  // Authenticate each socket from the access token in the handshake.
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Unauthorized'));
    try {
      const payload = verifyAccessToken(token);
      socket.user = { id: payload.sub, role: payload.role };
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    logger.debug({ user: socket.user.id }, 'socket connected');
    socket.join(`user:${socket.user.id}`); // personal room for notifications

    registerBattleHandlers(io, socket);

    socket.on('disconnect', () => logger.debug({ user: socket.user.id }, 'socket disconnected'));
  });

  return io;
}

/** Emit an event to a specific user's personal room (used by services). */
export function emitToUser(userId, event, payload) {
  io?.to(`user:${userId}`).emit(event, payload);
}
