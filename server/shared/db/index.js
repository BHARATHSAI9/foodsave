const { Pool } = require('pg');

// single connection pool shared across the app
// each module's repository uses this pool but only accesses its own tables
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'foodsave',
  user: process.env.DB_USER || 'foodsave_user',
  password: process.env.DB_PASSWORD || 'foodsave_pass',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('unexpected database error:', err);
});

// helper to run a query
const query = (text, params) => pool.query(text, params);

// helper to get a client for transactions
const getClient = () => pool.connect();

module.exports = { pool, query, getClient };
