import { io } from 'socket.io-client';
import { getAccessToken } from './api';

let socket = null;

/** Lazily create the authenticated socket connection. */
export function getSocket() {
  if (socket && socket.connected) return socket;
  socket = io('/', {
    auth: { token: getAccessToken() },
    autoConnect: true,
    transports: ['websocket', 'polling'],
  });
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
