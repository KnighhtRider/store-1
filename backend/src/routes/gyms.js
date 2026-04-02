const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        g.id, g.name, g.city, g.capacity, g.status, g.opens_at, g.closes_at,
        (SELECT COUNT(*) FROM checkins c WHERE c.gym_id = g.id AND c.checked_out IS NULL) AS current_occupancy,
        (SELECT COALESCE(SUM(p.amount), 0) FROM payments p WHERE p.gym_id = g.id AND p.paid_at >= CURRENT_DATE) AS today_revenue
      FROM gyms g
      ORDER BY g.name
    `);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/gyms error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id/live', async (req, res) => {
  try {
    const { id } = req.params;

    const gymResult = await pool.query(`
      SELECT
        g.id, g.name, g.city, g.capacity, g.status, g.opens_at, g.closes_at,
        (SELECT COUNT(*) FROM checkins c WHERE c.gym_id = g.id AND c.checked_out IS NULL) AS current_occupancy,
        (SELECT COALESCE(SUM(p.amount), 0) FROM payments p WHERE p.gym_id = g.id AND p.paid_at >= CURRENT_DATE) AS today_revenue
      FROM gyms g
      WHERE g.id = $1
    `, [id]);

    if (gymResult.rows.length === 0) {
      return res.status(404).json({ error: 'Gym not found' });
    }

    const [eventsResult, anomaliesResult] = await Promise.all([
      pool.query(`
        SELECT c.id, c.checked_in, c.checked_out,
          m.name AS member_name,
          CASE WHEN c.checked_out IS NULL THEN 'checkin' ELSE 'checkout' END AS type
        FROM checkins c
        JOIN members m ON m.id = c.member_id
        WHERE c.gym_id = $1
        ORDER BY c.checked_in DESC
        LIMIT 20
      `, [id]),
      pool.query(`
        SELECT id, type, severity, message, detected_at
        FROM anomalies
        WHERE gym_id = $1 AND resolved = FALSE
        ORDER BY detected_at DESC
      `, [id])
    ]);

    res.json({
      ...gymResult.rows[0],
      recent_events: eventsResult.rows,
      active_anomalies: anomaliesResult.rows
    });
  } catch (err) {
    console.error('GET /api/gyms/:id/live error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
