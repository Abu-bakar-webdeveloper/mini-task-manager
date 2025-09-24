import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

let socket = null; // Explicitly initialize as null

export const initSocket = () => {
  // Always check if socket exists and is connected
  if (socket && socket.connected) {
    console.log('♻️ Reusing existing socket connection');
    return socket;
  }

  // Clean up any existing socket first
  if (socket) {
    console.log('🧹 Cleaning up previous socket');
    socket.disconnect();
    socket = null;
  }

  // Create new socket connection
  socket = io(SOCKET_URL, {
    withCredentials: true,
    autoConnect: true,
  });

  // Debug events
  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('❌ Socket disconnected:', reason);
  });

  socket.on('error', (error) => {
    console.error('💥 Socket error:', error);
  });

  socket.on('connect_error', (error) => {
    console.error('🔌 Socket connection error:', error);
  });

  return socket;
};

export const getSocket = () => {
  if (!socket || !socket.connected) {
    console.warn('⚠️ Socket not connected, initializing...');
    return initSocket();
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    console.log('🔌 Disconnecting socket');
    socket.disconnect();
    socket = null;
  }
};

// HMR cleanup - crucial for Vite development
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    console.log('🔥 HMR cleanup - disconnecting socket');
    disconnectSocket();
  });
}