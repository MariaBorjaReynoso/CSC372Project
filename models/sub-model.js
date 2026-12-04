/*
  Name: Maria Reynoso
  Date: 12.04.2026
  CSC 372-01

  Database queries for TabbyTrack subscriptions (CRUD operations).
*/

const pool = require('./db');

/**
 * Gets all subscriptions for a given user, with optional category filter.
 * @param {number} userId - Logged-in user ID
 * @param {string|null} category - Optional category filter
 * @return {Promise<Array<Object>>} List of subscriptions
 */
async function getSubscriptionsByUser(userId, category) {
  let params = [userId];
  let query = `
    SELECT id, user_id, service_name, category, monthly_cost, renewal_day, active
    FROM subscriptions
    WHERE user_id = $1
  `;

  if (category && category !== 'All') {
    params.push(category);
    query += ` AND category = $${params.length}`;
  }

  query += ' ORDER BY renewal_day ASC, id ASC;';
  let result = await pool.query(query, params);
  return result.rows;
}

/**
 * Adds a new subscription for a user.
 * @param {number} userId - User ID
 * @param {string} serviceName - Name of subscription/bill
 * @param {string} category - Category name
 * @param {number} monthlyCost - Monthly cost in USD
 * @param {number} renewalDay - Day of month (1-31)
 * @return {Promise<Object>} Newly created subscription row
 */
async function addSubscription(userId, serviceName, category, monthlyCost, renewalDay) {
  let result = await pool.query(
    `INSERT INTO subscriptions (user_id, service_name, category, monthly_cost, renewal_day, active)
     VALUES ($1, $2, $3, $4, $5, true)
     RETURNING id, user_id, service_name, category, monthly_cost, renewal_day, active;`,
    [userId, serviceName.trim(), category.trim(), monthlyCost, renewalDay]
  );
  return result.rows[0];
}

/**
 * Updates an existing subscription's fields.
 * @param {number} id - Subscription ID
 * @param {string} serviceName - Updated service name
 * @param {string} category - Updated category
 * @param {number} monthlyCost - Updated monthly cost
 * @param {number} renewalDay - Updated renewal day
 * @param {boolean} active - Active status
 * @return {Promise<Object|undefined>} Updated subscription row
 */
async function updateSubscription(id, serviceName, category, monthlyCost, renewalDay, active) {
  let result = await pool.query(
    `UPDATE subscriptions
     SET service_name = $1, category = $2, monthly_cost = $3, renewal_day = $4, active = $5
     WHERE id = $6
     RETURNING id, user_id, service_name, category, monthly_cost, renewal_day, active;`,
    [serviceName.trim(), category.trim(), monthlyCost, renewalDay, active, id]
  );
  return result.rows[0];
}

/**
 * Deletes a subscription by ID.
 * @param {number} id - Subscription ID
 * @return {Promise<boolean>} True if deleted
 */
async function deleteSubscription(id) {
  let result = await pool.query('DELETE FROM subscriptions WHERE id = $1 RETURNING id;', [id]);
  return result.rows.length > 0;
}

module.exports = {
  getSubscriptionsByUser,
  addSubscription,
  updateSubscription,
  deleteSubscription
};