const anomalyService = require('../services/anomalyService');
const { broadcast } = require('../websocket/server');
const pool = require('../db/pool');

let intervalId = null;

async function runCycle() {
  try {
    const [zeroCheckins, capacityBreaches, revenueDrops, resolvedIds] = await Promise.all([
      anomalyService.detectZeroCheckins(pool),
      anomalyService.detectCapacityBreaches(pool),
      anomalyService.detectRevenueDrop(pool),
      anomalyService.resolveStaleAnomalies(pool)
    ]);

    let newCount = 0;

    for (const item of zeroCheckins) {
      const { rows } = await pool.query(`
        INSERT INTO anomalies (gym_id, type, severity, message)
        VALUES ($1, 'zero_checkins', 'critical', $2)
        ON CONFLICT DO NOTHING
        RETURNING id
      `, [item.gym_id, `No check-ins at ${item.gym_name} during operating hours`]);

      if (rows.length > 0) {
        newCount++;
        broadcast('ANOMALY_DETECTED', {
          anomaly_id: rows[0].id,
          gym_id: item.gym_id,
          gym_name: item.gym_name,
          type: 'zero_checkins',
          severity: 'critical',
          message: `No check-ins at ${item.gym_name} during operating hours`
        });
      }
    }

    for (const item of capacityBreaches) {
      const { rows } = await pool.query(`
        INSERT INTO anomalies (gym_id, type, severity, message)
        VALUES ($1, 'capacity_breach', 'warning', $2)
        ON CONFLICT DO NOTHING
        RETURNING id
      `, [item.gym_id, `${item.gym_name} at ${item.pct}% capacity (${item.current_occupancy}/${item.capacity})`]);

      if (rows.length > 0) {
        newCount++;
        broadcast('ANOMALY_DETECTED', {
          anomaly_id: rows[0].id,
          gym_id: item.gym_id,
          gym_name: item.gym_name,
          type: 'capacity_breach',
          severity: 'warning',
          message: `${item.gym_name} at ${item.pct}% capacity (${item.current_occupancy}/${item.capacity})`
        });
      }
    }

    for (const item of revenueDrops) {
      const { rows } = await pool.query(`
        INSERT INTO anomalies (gym_id, type, severity, message)
        VALUES ($1, 'revenue_drop', 'warning', $2)
        ON CONFLICT DO NOTHING
        RETURNING id
      `, [item.gym_id, `Revenue at ${item.gym_name} dropped ${item.drop_pct}% vs last week`]);

      if (rows.length > 0) {
        newCount++;
        broadcast('ANOMALY_DETECTED', {
          anomaly_id: rows[0].id,
          gym_id: item.gym_id,
          gym_name: item.gym_name,
          type: 'revenue_drop',
          severity: 'warning',
          message: `Revenue at ${item.gym_name} dropped ${item.drop_pct}% vs last week`
        });
      }
    }

    for (const id of resolvedIds) {
      const { rows } = await pool.query(
        'SELECT a.*, g.name AS gym_name FROM anomalies a JOIN gyms g ON g.id = a.gym_id WHERE a.id = $1',
        [id]
      );
      if (rows.length > 0) {
        const a = rows[0];
        broadcast('ANOMALY_RESOLVED', {
          anomaly_id: a.id,
          gym_id: a.gym_id,
          gym_name: a.gym_name,
          type: a.type
        });
      }
    }

    console.log(`Anomaly check complete: ${newCount} new, ${resolvedIds.length} resolved`);
  } catch (err) {
    console.error('Anomaly detection cycle error:', err.message);
  }
}

function start() {
  if (intervalId) return;
  console.log('Anomaly detector started (30s interval)');
  runCycle();
  intervalId = setInterval(runCycle, 30000);
}

function stop() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    console.log('Anomaly detector stopped');
  }
}

module.exports = { start, stop };
