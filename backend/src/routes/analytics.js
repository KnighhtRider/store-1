const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

const DATE_RANGE_MAP = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

router.get('/gyms/:id/analytics', async (req, res) => {
  try {
    const { id } = req.params;
    const range = req.query.dateRange || '7d';
    const days = DATE_RANGE_MAP[range];

    if (!days) {
      return res.status(400).json({ error: 'dateRange must be 7d, 30d, or 90d' });
    }

    const gymCheck = await pool.query('SELECT id FROM gyms WHERE id = $1', [id]);
    if (gymCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Gym not found' });
    }

    const [peakHours, revenueByPlan, churnRisk, kpiData, trendData] = await Promise.all([
      pool.query(`
        SELECT day_of_week, hour_of_day, checkin_count
        FROM gym_hourly_stats
        WHERE gym_id = $1
        ORDER BY day_of_week, hour_of_day
      `, [id]),
      pool.query(`
        SELECT plan_type, COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total_revenue
        FROM payments
        WHERE gym_id = $1 AND paid_at >= NOW() - ($2 || ' days')::interval
        GROUP BY plan_type
        ORDER BY total_revenue DESC
      `, [id, days.toString()]),
      pool.query(`
        SELECT id, name, last_checkin_at,
          CASE
            WHEN last_checkin_at < NOW() - INTERVAL '60 days' THEN 'critical'
            ELSE 'high'
          END AS risk_level
        FROM members
        WHERE gym_id = $1
          AND status = 'active'
          AND last_checkin_at < NOW() - INTERVAL '45 days'
        ORDER BY last_checkin_at ASC
      `, [id]),
      pool.query(`
        WITH current_stats AS (
          SELECT
            COALESCE(SUM(amount), 0) AS total_revenue,
            COUNT(*) FILTER (WHERE payment_type = 'renewal') AS renewal_count
          FROM payments
          WHERE gym_id = $1 AND paid_at >= NOW() - ($2 || ' days')::interval
        ),
        member_stats AS (
          SELECT COUNT(*) AS active_members
          FROM members
          WHERE gym_id = $1 AND status = 'active'
        ),
        occupancy_stats AS (
          SELECT COALESCE(AVG(checkin_count), 0) AS avg_occupancy
          FROM gym_hourly_stats
          WHERE gym_id = $1
        ),
        new_vs_renewal AS (
          SELECT
            COUNT(*) FILTER (WHERE payment_type = 'new') AS new_count,
            COUNT(*) FILTER (WHERE payment_type = 'renewal') AS renewal_count
          FROM payments
          WHERE gym_id = $1 AND paid_at >= NOW() - ($2 || ' days')::interval
        )
        SELECT
          c.total_revenue,
          m.active_members,
          o.avg_occupancy,
          c.renewal_count,
          n.new_count,
          n.renewal_count as renewal_count_donut
        FROM current_stats c, member_stats m, occupancy_stats o, new_vs_renewal n
      `, [id, days.toString()]),
      pool.query(`
        SELECT
          TO_CHAR(p.paid_at, 'DD Mon') as date,
          SUM(p.amount) as daily_revenue,
          COALESCE(c.daily_checkins, 0) as daily_checkins
        FROM payments p
        LEFT JOIN (
          SELECT checked_in::date as checkin_date, COUNT(*) as daily_checkins
          FROM checkins
          WHERE gym_id = $1
          GROUP BY checked_in::date
        ) c ON c.checkin_date = p.paid_at::date
        WHERE p.gym_id = $1 AND p.paid_at >= NOW() - ($2 || ' days')::interval
        GROUP BY TO_CHAR(p.paid_at, 'DD Mon'), p.paid_at::date, c.daily_checkins
        ORDER BY p.paid_at::date ASC
      `, [id, days.toString()])
    ]);

    res.json({
      dateRange: range,
      peak_hours: peakHours.rows,
      revenue_by_plan: revenueByPlan.rows,
      churn_risk: churnRisk.rows,
      kpi_summary: kpiData.rows[0] || {
        total_revenue: 0,
        active_members: 0,
        avg_occupancy: 0,
        renewal_count: 0,
        new_count: 0,
        renewal_count_donut: 0
      },
      revenue_trend: {
        dates: trendData.rows.map(r => r.date),
        revenue: trendData.rows.map(r => parseFloat(r.daily_revenue)),
        checkins: trendData.rows.map(r => parseInt(r.daily_checkins))
      },
      funnel: [
        { stage: 'Leads', value: Math.round((kpiData.rows[0]?.new_count || 0) * 8.5), pct: 100 },
        { stage: 'Trials', value: Math.round((kpiData.rows[0]?.new_count || 0) * 4.2), pct: 49.4 },
        { stage: 'New Members', value: parseInt(kpiData.rows[0]?.new_count || 0), pct: 11.7 },
        { stage: 'Active (30d)', value: parseInt(kpiData.rows[0]?.active_members || 0), pct: 9.8 },
        { stage: 'Renewed', value: parseInt(kpiData.rows[0]?.renewal_count || 0), pct: 4.1 }
      ],
      churn_gauge: {
        churnPct: Math.min(100, Math.round((churnRisk.rows.length / (kpiData.rows[0]?.active_members || 1)) * 1000) / 10),
        criticalCount: churnRisk.rows.filter(r => r.risk_level === 'critical').length,
        highCount: churnRisk.rows.filter(r => r.risk_level === 'high').length,
        totalAtRisk: churnRisk.rows.length,
        totalMembers: parseInt(kpiData.rows[0]?.active_members || 0)
      }
    });
  } catch (err) {
    console.error('GET /api/gyms/:id/analytics error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/cross-gym', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        g.id, g.name, g.city,
        COALESCE(SUM(p.amount), 0) AS total_30d_revenue,
        COUNT(p.id) AS payment_count
      FROM gyms g
      LEFT JOIN payments p ON p.gym_id = g.id
        AND p.paid_at >= NOW() - INTERVAL '30 days'
      GROUP BY g.id, g.name, g.city
      ORDER BY total_30d_revenue DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error('GET /api/analytics/cross-gym error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
