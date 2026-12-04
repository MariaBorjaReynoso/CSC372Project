/*
  Name: Maria Reynoso
  Date: 12.04.2026
  CSC 372-01

  Routes for TabbyTrack subscriptions and currency conversion.
*/

const express = require('express');
const router = express.Router();
const subController = require('../controllers/sub-controller');

router.get('/subscriptions', subController.fetchSubscriptions);
router.post('/subscriptions', subController.createSubscription);
router.put('/subscriptions/:id', subController.editSubscription);
router.delete('/subscriptions/:id', subController.removeSubscription);
router.get('/rates', subController.fetchCurrencyRate);

module.exports = router;