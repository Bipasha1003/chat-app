const pool = require('../db');

function registerChatSocket(io) {
  const onlineUsers = new Map(); // socket.id -> username

  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on('userJoined', (username) => {
      onlineUsers.set(socket.id, username);
      io.emit('onlineUsers', Array.from(new Set(onlineUsers.values())));
    });

    socket.on('sendMessage', (message) => {
      try {
        socket.broadcast.emit('newMessage', message);
      } catch (err) {
        console.error('Error broadcasting message:', err);
      }
    });

    socket.on('typing', (username) => {
      socket.broadcast.emit('userTyping', username);
    });

    socket.on('stopTyping', (username) => {
      socket.broadcast.emit('userStoppedTyping', username);
    });

    // Recipient's client acknowledges receipt
    socket.on('messageDelivered', async (messageId) => {
      try {
        await pool.query(
          "UPDATE messages SET status = 'delivered' WHERE id = $1 AND status = 'sent'",
          [messageId]
        );
        io.emit('messageStatusUpdate', { id: messageId, status: 'delivered' });
      } catch (err) {
        console.error('Error updating delivered status:', err);
      }
    });

    // Recipient's client confirms it was actually viewed
    socket.on('messageRead', async (messageId) => {
      try {
        await pool.query(
          "UPDATE messages SET status = 'read' WHERE id = $1",
          [messageId]
        );
        io.emit('messageStatusUpdate', { id: messageId, status: 'read' });
      } catch (err) {
        console.error('Error updating read status:', err);
      }
    });

    socket.on('disconnect', (reason) => {
      console.log(`Client disconnected: ${socket.id} (${reason})`);
      onlineUsers.delete(socket.id);
      io.emit('onlineUsers', Array.from(new Set(onlineUsers.values())));
    });

    socket.on('error', (err) => {
      console.error('Socket error:', err);
    });
  });
}

module.exports = registerChatSocket;