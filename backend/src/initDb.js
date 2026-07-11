// Run once to create the messages table: npm run db:init
require('dotenv').config();
const pool = require('./db');

const createTableSQL = `
  CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    sender TEXT NOT NULL,
    text TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'sent',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
`;

const addStatusColumnSQL = `
  ALTER TABLE messages ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'sent';
`;

async function init() {
  try {
    await pool.query(createTableSQL);
    await pool.query(addStatusColumnSQL); // safe no-op if table is freshly created
    console.log('messages table ready (with status column).');
  } catch (err) {
    console.error('Failed to create table:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

init();