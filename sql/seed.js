/*
  Name: Maria Reynoso
  Date: 12.04.2026
  CSC 372-01

  Creates the users and subscriptions tables and adds starter demo data.
*/

const pool = require('../models/db');

/**
 * Drops old tables, creates users and subscriptions tables, and seeds starter rows.
 * @return {Promise<void>}
 */
async function seedDatabase() {
  try {
    await pool.query('DROP TABLE IF EXISTS subscriptions;');
    await pool.query('DROP TABLE IF EXISTS users;');

    await pool.query(`
      CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(100) NOT NULL
      );
    `);

    await pool.query(`
      CREATE TABLE subscriptions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        service_name VARCHAR(100) NOT NULL,
        category VARCHAR(50) NOT NULL,
        monthly_cost NUMERIC(10, 2) NOT NULL,
        renewal_day INTEGER NOT NULL CHECK (renewal_day BETWEEN 1 AND 31),
        active BOOLEAN NOT NULL DEFAULT true
      );
    `);

    let userRes = await pool.query(
      'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id;',
      ['demo', '1234']
    );
    let demoUserId = userRes.rows[0].id;

    let starterSubs = [
      { name: 'Spotify Student', category: 'Music', cost: 5.99, day: 5, active: true },
      { name: 'Netflix Basic', category: 'Streaming', cost: 15.49, day: 14, active: true },
      { name: 'iCloud+ 50GB', category: 'Apps', cost: 0.99, day: 22, active: true }
    ];

    for (let item of starterSubs) {
      await pool.query(
        'INSERT INTO subscriptions (user_id, service_name, category, monthly_cost, renewal_day, active) VALUES ($1, $2, $3, $4, $5, $6);',
        [demoUserId, item.name, item.category, item.cost, item.day, item.active]
      );
    }

    console.log('TabbyTrack database seeded successfully!');
  } catch (err) {
    console.error('Error seeding database:', err);
  } finally {
    await pool.end();
  }
}

seedDatabase();