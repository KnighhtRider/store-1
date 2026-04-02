const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

router.get('/', async (req, res) => {
  try {
    const conditions = ['resolved = FALSE'];
    const params = [];
    let paramIndex = 1;

    if (req.query.gym_id) {
      conditions.push(`gym_id = $${paramIndex++}`);
      params.push(req.query.gym_id);
    }

    if (req.query.severity) {
      conditions.push(`severity = $${paramIndex++}`);
      params.push(req.query.severity);
    }

    const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

    const { rows } = await pool.query(`
      SELECT a.id, a.gym_id, a.type, a.severity, a.message, a.dismissed,
        a.detected_at, g.name AS gym_name
      FROM anomalies a
      JOIN gyms g ON g.id = a.gym_id
      ${whereClause}
      ORDER BY a.detected_at DESC
    `, params);

    res.json(rows);
  } catch (err) {
    console.error('GET /api/anomalies error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/:id/dismiss', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'UPDATE anomalies SET dismissed = TRUE WHERE id = $1 AND severity = $2 RETURNING *',
      [id, 'warning']
    );

    if (result.rows.length === 0) {
      const check = await pool.query('SELECT severity FROM anomalies WHERE id = $1', [id]);
      if (check.rows.length === 0) {
        return res.status(404).json({ error: 'Anomaly not found' });
      }
      if (check.rows[0].severity === 'critical') {
        return res.status(403).json({ error: 'Cannot dismiss critical anomalies' });
      }
      return res.status(404).json({ error: 'Anomaly not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('PATCH /api/anomalies/:id/dismiss error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
