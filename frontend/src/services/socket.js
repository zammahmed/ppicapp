import { io } from 'socket.io-client';
import { API_BASE_URL } from './api';

let socket;

export function connectSocket() {
  if (socket?.connected) return socket;
  socket = io(API_BASE_URL, { withCredentials: true });
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
