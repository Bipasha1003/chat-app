const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/messages - fetch full chat history, oldest first
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, sender, text, status, created_at AS "createdAt" FROM messages ORDER BY created_at ASC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// POST /api/messages - persist a new message
router.post('/', async (req, res) => {
  const { sender, text } = req.body;

  if (!sender || !text || !text.trim()) {
    return res.status(400).json({ error: 'sender and text are required' });
  }

  try {
    const result = await pool.query(
      "INSERT INTO messages (sender, text, status) VALUES ($1, $2, 'sent') RETURNING id, sender, text, status, created_at AS \"createdAt\"",
      [sender, text.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error saving message:', err);
    res.status(500).json({ error: 'Failed to save message' });
  }
});

module.exports = router;