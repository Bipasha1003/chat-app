const { Pool } = require('pg');

// Single pool shared across the app. Supabase's pooled connection (port 6543)
// works fine here since these are simple, short queries.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // required for Supabase
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle DB client:', err);
});

module.exports = pool;
