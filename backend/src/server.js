require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const messagesRouter = require('./routes/messages');
const registerChatSocket = require('./sockets/chatSocket');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/messages', messagesRouter);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Catch-all error handler so an unhandled route error doesn't crash the process
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

registerChatSocket(io);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
