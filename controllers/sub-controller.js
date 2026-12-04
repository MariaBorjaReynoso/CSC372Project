/*
  Name: Maria Reynoso
  Date: 12.04.2026
  CSC 372-01

  Controller for TabbyTrack subscriptions CRUD endpoints and external
  Frankfurter currency exchange rate lookup.
*/

const subModel = require('../models/sub-model');

/**
 * GET /api/subscriptions?userId=&category=
 * Returns all subscriptions for a user.
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @return {Promise<void>}
 */
async function fetchSubscriptions(req, res) {
  try {
    let { userId, category } = req.query;
    if (!userId) {
      return res.status(400).json({ error: 'userId query parameter is required.' });
    }

    let items = await subModel.getSubscriptionsByUser(userId, category || null);
    res.json({ subscriptions: items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load subscriptions.' });
  }
}

/**
 * POST /api/subscriptions
 * Creates a new subscription record.
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @return {Promise<void>}
 */
async function createSubscription(req, res) {
  try {
    let { userId, serviceName, category, monthlyCost, renewalDay } = req.body;
    if (!userId || !serviceName || !category || monthlyCost === undefined || !renewalDay) {
      return res.status(400).json({ error: 'All subscription fields are required.' });
    }

    let costNum = parseFloat(monthlyCost);
    let dayNum = parseInt(renewalDay, 10);
    if (isNaN(costNum) || costNum < 0 || isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
      return res.status(400).json({ error: 'Invalid cost or renewal day (1-31).' });
    }

    let created = await subModel.addSubscription(userId, serviceName, category, costNum, dayNum);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add subscription.' });
  }
}

/**
 * PUT /api/subscriptions/:id
 * Updates an existing subscription (used for toggling active/paused or editing).
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @return {Promise<void>}
 */
async function editSubscription(req, res) {
  try {
    let id = req.params.id;
    let { serviceName, category, monthlyCost, renewalDay, active } = req.body;

    if (!serviceName || !category || monthlyCost === undefined || !renewalDay || active === undefined) {
      return res.status(400).json({ error: 'All fields are required to update subscription.' });
    }

    let updated = await subModel.updateSubscription(
      id,
      serviceName,
      category,
      parseFloat(monthlyCost),
      parseInt(renewalDay, 10),
      Boolean(active)
    );

    if (!updated) {
      return res.status(404).json({ error: 'Subscription not found.' });
    }

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update subscription.' });
  }
}

/**
 * DELETE /api/subscriptions/:id
 * Deletes a subscription by ID.
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @return {Promise<void>}
 */
async function removeSubscription(req, res) {
  try {
    let deleted = await subModel.deleteSubscription(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Subscription not found.' });
    }
    res.json({ message: 'Subscription deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete subscription.' });
  }
}

/**
 * GET /api/rates?to=EUR
 * Fetches live USD exchange rate from the external Frankfurter API.
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @return {Promise<void>}
 */
async function fetchCurrencyRate(req, res) {
  try {
    let target = (req.query.to || 'EUR').toUpperCase();
    if (target === 'USD') {
      return res.json({ currency: 'USD', rate: 1 });
    }

    let apiRes = await fetch(`https://api.frankfurter.app/latest?from=USD&to=${encodeURIComponent(target)}`);
    if (!apiRes.ok) {
      return res.status(502).json({ error: 'External currency API unavailable.' });
    }

    let data = await apiRes.json();
    let rate = data.rates[target];
    if (!rate) {
      return res.status(400).json({ error: 'Unsupported currency code.' });
    }

    res.json({ currency: target, rate });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch currency rate.' });
  }
}

module.exports = {
  fetchSubscriptions,
  createSubscription,
  editSubscription,
  removeSubscription,
  fetchCurrencyRate
};