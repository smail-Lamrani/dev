import { io } from 'socket.io-client';

let socket = null;

const connectWebSocket = (token) => {
  socket = io('http://localhost:3000', {
    auth: {
      token: token,
    },
  });

  socket.on('connect', () => {
    console.log('Connected to WebSocket server');
  });

  socket.on('connect_error', (error) => {
    console.error('WebSocket connection error:', error);
  });

  socket.on('taskAdded', (task) => {
    // Update UI with the new task
    console.log('Task added:', task);
  });

  socket.on('taskUpdated', (task) => {
    // Update the UI with the updated task
    console.log('Task updated:', task);
  });

  socket.on('taskDeleted', (taskId) => {
    // Remove the task from the UI
    console.log('Task deleted:', taskId);
  });
};

const disconnectWebSocket = () => {
  if (socket) {
    socket.disconnect();
    console.log('Disconnected from WebSocket server');
  }
};

export { connectWebSocket, disconnectWebSocket };