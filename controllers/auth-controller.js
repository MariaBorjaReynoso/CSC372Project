/*
  Name: Maria Reynoso
  Date: 12.04.2026
  CSC 372-01

  Handles user login and registration requests for TabbyTrack.
*/

const userModel = require('../models/user-model');

/**
 * POST /api/auth/login
 * Logs in an existing user with username and password.
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @return {Promise<void>}
 */
async function login(req, res) {
  try {
    let { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    let user = await userModel.findUserByUsername(username);
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    res.json({ id: user.id, username: user.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login.' });
  }
}

/**
 * POST /api/auth/register
 * Registers a new user account.
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @return {Promise<void>}
 */
async function register(req, res) {
  try {
    let { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    let existing = await userModel.findUserByUsername(username);
    if (existing) {
      return res.status(409).json({ error: 'Username already taken.' });
    }

    let newUser = await userModel.createUser(username, password);
    res.status(201).json(newUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during registration.' });
  }
}

module.exports = {
  login,
  register
};