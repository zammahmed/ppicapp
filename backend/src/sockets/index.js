import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { socketAuthenticate } from './socketAuth.js';

let socketServer;

export function emitSocketEvent(room, event, payload) {
  socketServer?.to(room).emit(event, payload);
}

export function createSocketServer(httpServer) {
  socketServer = new Server(httpServer, {
    cors: { origin: env.corsOrigin, credentials: true },
  });
  const io = socketServer;
  io.use(socketAuthenticate);
  io.on('connection', (socket) => {
    const { id, department, role } = socket.data.user;
    socket.join(`user:${id}`);
    socket.join(`department:${department}`);
    socket.join(`role:${role}`);
    io.to(`user:${id}`).emit('user:connected', { userId: id });
    socket.on('disconnect', () => {
      io.to(`user:${id}`).emit('user:disconnected', { userId: id });
    });
  });
  return io;
}
