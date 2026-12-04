/*
  Name: Maria Reynoso
  Date: 12.04.2026
  CSC 372-01

  Routes for TabbyTrack authentication.
*/

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth-controller');

router.post('/login', authController.login);
router.post('/register', authController.register);

module.exports = router;