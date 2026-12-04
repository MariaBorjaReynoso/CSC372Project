/*
  Name: Maria Reynoso
  Date: 12.04.2026
  CSC 372-01

  Database connection pool for PostgreSQL on Neon.
*/

const { Pool } = require('pg');
require('dotenv').config();

let pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

module.exports = pool;