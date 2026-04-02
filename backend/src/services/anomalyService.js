async function detectZeroCheckins(pool) {
  const { rows } = await pool.query(`
    SELECT g.id AS gym_id, g.name AS gym_name
    FROM gyms g
    WHERE g.status = 'active'
      AND LOCALTIME BETWEEN g.opens_at AND g.closes_at
      AND NOT EXISTS (
        SELECT 1 FROM checkins c
        WHERE c.gym_id = g.id AND c.checked_out IS NULL
      )
      AND (
        SELECT MAX(c2.checked_in) FROM checkins c2
        WHERE c2.gym_id = g.id
      ) < NOW() - INTERVAL '2 hours'
      AND NOT EXISTS (
        SELECT 1 FROM anomalies a
        WHERE a.gym_id = g.id AND a.type = 'zero_checkins' AND a.resolved = FALSE
      )
  `);
  return rows;
}

async function detectCapacityBreaches(pool) {
  const { rows } = await pool.query(`
    SELECT g.id AS gym_id, g.name AS gym_name,
      COUNT(*)::int AS current_occupancy,
      g.capacity,
      ROUND(COUNT(*)::numeric / g.capacity * 100, 1) AS pct
    FROM checkins c
    JOIN gyms g ON g.id = c.gym_id
    WHERE c.checked_out IS NULL
      AND g.status = 'active'
    GROUP BY g.id, g.name, g.capacity
    HAVING COUNT(*) > g.capacity * 0.90
      AND NOT EXISTS (
        SELECT 1 FROM anomalies a
        WHERE a.gym_id = g.id AND a.type = 'capacity_breach' AND a.resolved = FALSE
      )
  `);
  return rows;
}

async function detectRevenueDrop(pool) {
  const { rows } = await pool.query(`
    WITH today_rev AS (
      SELECT gym_id, COALESCE(SUM(amount), 0) AS revenue
      FROM payments
      WHERE paid_at >= CURRENT_DATE
      GROUP BY gym_id
    ),
    last_week_rev AS (
      SELECT gym_id, COALESCE(SUM(amount), 0) AS revenue
      FROM payments
      WHERE paid_at >= date_trunc('day', NOW() - INTERVAL '7 days')
        AND paid_at < date_trunc('day', NOW() - INTERVAL '6 days')
      GROUP BY gym_id
    )
    SELECT g.id AS gym_id, g.name AS gym_name,
      t.revenue AS today_revenue,
      COALESCE(l.revenue, 0) AS last_week_revenue,
      CASE WHEN COALESCE(l.revenue, 0) > 0
        THEN ROUND(((1 - t.revenue / l.revenue) * 100)::numeric, 1)
        ELSE 0 END AS drop_pct
    FROM gyms g
    JOIN today_rev t ON t.gym_id = g.id
    LEFT JOIN last_week_rev l ON l.gym_id = g.id
    WHERE g.status = 'active'
      AND COALESCE(l.revenue, 0) > 0
      AND t.revenue < l.revenue * 0.70
      AND NOT EXISTS (
        SELECT 1 FROM anomalies a
        WHERE a.gym_id = g.id AND a.type = 'revenue_drop' AND a.resolved = FALSE
      )
  `);
  return rows;
}

async function resolveStaleAnomalies(pool) {
  const resolvedIds = [];

  const unresolved = await pool.query(`
    SELECT a.id, a.type, a.gym_id
    FROM anomalies a
    WHERE a.resolved = FALSE
  `);

  for (const anomaly of unresolved.rows) {
    let shouldResolve = false;

    if (anomaly.type === 'zero_checkins') {
      const { rows } = await pool.query(`
        SELECT COUNT(*) AS open_count
        FROM checkins
        WHERE gym_id = $1 AND checked_out IS NULL
      `, [anomaly.gym_id]);
      shouldResolve = parseInt(rows[0].open_count) > 0;
    } else if (anomaly.type === 'capacity_breach') {
      const { rows } = await pool.query(`
        SELECT
          COALESCE(COUNT(*), 0)::int AS occ,
          g.capacity
        FROM gyms g
        LEFT JOIN checkins c ON c.gym_id = g.id AND c.checked_out IS NULL
        WHERE g.id = $1
        GROUP BY g.capacity
      `, [anomaly.gym_id]);
      if (rows.length > 0) {
        shouldResolve = parseInt(rows[0].occ) < parseInt(rows[0].capacity) * 0.85;
      }
    } else if (anomaly.type === 'revenue_drop') {
      const { rows } = await pool.query(`
        WITH today_rev AS (
          SELECT COALESCE(SUM(amount), 0) AS revenue
          FROM payments
          WHERE gym_id = $1 AND paid_at >= CURRENT_DATE
        ),
        last_week_rev AS (
          SELECT COALESCE(SUM(amount), 0) AS revenue
          FROM payments
          WHERE gym_id = $1
            AND paid_at >= date_trunc('day', NOW() - INTERVAL '7 days')
            AND paid_at < date_trunc('day', NOW() - INTERVAL '6 days')
        )
        SELECT t.revenue AS today_rev, l.revenue AS last_week_rev
        FROM today_rev t, last_week_rev l
      `, [anomaly.gym_id]);
      if (rows.length > 0 && parseFloat(rows[0].last_week_rev) > 0) {
        shouldResolve = parseFloat(rows[0].today_rev) >= parseFloat(rows[0].last_week_rev) * 0.80;
      }
    }

    if (shouldResolve) {
      await pool.query(
        'UPDATE anomalies SET resolved = TRUE, resolved_at = NOW() WHERE id = $1',
        [anomaly.id]
      );
      resolvedIds.push(anomaly.id);
    }
  }

  return resolvedIds;
}

module.exports = {
  detectZeroCheckins,
  detectCapacityBreaches,
  detectRevenueDrop,
  resolveStaleAnomalies
};
