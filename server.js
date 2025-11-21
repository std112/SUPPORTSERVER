// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

const chatHistory = {};

io.on('connection', (socket) => {
  socket.on('join-session', ({ sessionId, name, role }) => {
    if (!sessionId) return;
    const room = `session-${sessionId}`;
    socket.join(room);
    socket.sessionId = sessionId;
    socket.username = name;
    socket.role = role;

    chatHistory[sessionId] = chatHistory[sessionId] || [];
    socket.emit('chat-history', chatHistory[sessionId]);

    const joinMsg = { name:'System', role:'system', text:`${socket.username} joined.`, ts: Date.now() };
    chatHistory[sessionId].push(joinMsg);
    io.to(room).emit('message', joinMsg);
  });

  socket.on('send-message', ({ sessionId, name, text }) => {
    if (!sessionId || !text) return;
    const room = `session-${sessionId}`;
    const msg = { name, role: socket.role, text, ts: Date.now() };
    chatHistory[sessionId].push(msg);
    io.to(room).emit('message', msg);
  });
});

server.listen(PORT);
