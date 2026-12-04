/*
  Name: Maria Reynoso
  Date: 12.04.2026
  CSC 372-01

  Database queries for TabbyTrack user accounts.
*/

const pool = require('./db');

/**
 * Finds a user by username.
 * @param {string} username - Username to search for
 * @return {Promise<Object|undefined>} User row if found
 */
async function findUserByUsername(username) {
  let result = await pool.query(
    'SELECT id, username, password FROM users WHERE LOWER(username) = LOWER($1);',
    [username.trim()]
  );
  return result.rows[0];
}

/**
 * Creates a new user account in the database.
 * @param {string} username - New username
 * @param {string} password - Password
 * @return {Promise<Object>} Newly created user row
 */
async function createUser(username, password) {
  let result = await pool.query(
    'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username;',
    [username.trim(), password]
  );
  return result.rows[0];
}

module.exports = {
  findUserByUsername,
  createUser
};