const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Middleware to authenticate WebSocket sessions
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication error'));

  jwt.verify(token, 'your_jwt_secret', (err, decoded) => {
    if (err) return next(new Error('Authentication error'));
    socket.decoded = decoded; // Assign decoded token to the socket
    next();
  });
});

let tasks = [];

// Emit the initial list of tasks to the newly connected client
io.on('connection', (socket) => {
  console.log('A user connected with id:', socket.id);
  socket.emit('tasks', tasks);

  // Event listener for creating a new task
  socket.on('createTask', (task) => {
    tasks.push(task);
    io.emit('tasks', tasks);
  });

  // Event listener for updating an existing task
  socket.on('updateTask', (taskId, updatedTask) => {
    tasks = tasks.map(task => task.id === taskId ? updatedTask : task);
    io.emit('tasks', tasks);
  });

  // Event listener for deleting a task
  socket.on('deleteTask', (taskId) => {
    tasks = tasks.filter(task => task.id !== taskId);
    io.emit('tasks', tasks);
  });

  // Handle client disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected with id:', socket.id);
  });
});

// Error handling for server startup
server.on('error', (error) => {
  console.error('Server error:', error);
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});