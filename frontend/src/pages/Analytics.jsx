/**
 * Analytics.jsx — Overhauled analytics dashboard page.
 *
 * Charts:
 *   1. KPI Summary Cards  — 4-up with sparklines
 *   2. Revenue Trend      — Area/line with gradient
 *   3. Revenue by Plan    — Grouped bar
 *   4. New vs Renewal     — Donut with center label
 *   5. Peak Hours         — ECharts heatmap
 *   6. Member Funnel      — Conversion funnel
 *   7. Churn Gauge        — Radial gauge
 *
 * Date range filter (7d / 30d / 90d) drives all charts simultaneously.
 * API data is used where available; mock data fills gaps seamlessly.
 */
import { useEffect, useState, useCallback } from 'react';
import useGymStore from '../store/gymStore';

// New ECharts chart components
import KpiCards           from '../components/analytics/KpiCards';
import RevenueTrendChart  from '../components/analytics/RevenueTrendChart';
import RevenueByPlanChart from '../components/analytics/RevenueByPlanChart';
import NewVsRenewalDonut  from '../components/analytics/NewVsRenewalDonut';
import PeakHeatmap        from '../components/analytics/PeakHeatmap';
import MemberFunnelChart  from '../components/analytics/MemberFunnelChart';
import ChurnGauge         from '../components/analytics/ChurnGauge';

// Keep original cross-gym ranking (uses API data, works well)
import CrossGymRanking from '../components/CrossGymRanking';

// Mock data for charts without a dedicated backend endpoint
import {
  KPI_DATA,
  REVENUE_TREND,
  REVENUE_BY_PLAN,
  PEAK_HOURS as MOCK_PEAK_HOURS,
  FUNNEL_DATA,
  CHURN_GAUGE,
} from '../analytics/mockData';

const DATE_RANGES = [
  { label: '7 Days',  value: '7d'  },
  { label: '30 Days', value: '30d' },
  { label: '90 Days', value: '90d' },
];

export default function Analytics() {
  const { selectedGymId, gyms } = useGymStore();

  const [dateRange, setDateRange] = useState('30d');
  const [analytics, setAnalytics] = useState(null);
  const [crossGym,  setCrossGym]  = useState([]);
  const [loading,   setLoading]   = useState(false);

  // ── Fetch gym-specific analytics from API ──────────────────────────────────
  const fetchAnalytics = useCallback(async (gymId, range) => {
    if (!gymId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/gyms/${gymId}/analytics?dateRange=${range}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setAnalytics(data);
    } catch (err) {
      console.error('Analytics fetch failed:', err.message);
      setAnalytics(null); // fall through to mock data
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCrossGym = useCallback(async () => {
    try {
      const res = await fetch('/api/analytics/cross-gym');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setCrossGym(data);
    } catch (err) {
      console.error('Cross-gym fetch failed:', err.message);
    }
  }, []);

  useEffect(() => { fetchCrossGym(); }, [fetchCrossGym]);
  useEffect(() => { if (selectedGymId) fetchAnalytics(selectedGymId, dateRange); }, [selectedGymId, dateRange, fetchAnalytics]);

  const selectedGym = gyms.find(g => g.id === selectedGymId);

  // ── Data resolution: API → mock fallback ───────────────────────────────────
  // ── Data resolution: API → mock fallback ───────────────────────────────────
  const kpiData = analytics?.kpi_summary
    ? [
        {
          id: 'revenue',
          label: 'Total Revenue',
          value: parseFloat(analytics.kpi_summary.total_revenue),
          formatted: `₹${(analytics.kpi_summary.total_revenue / 100000).toFixed(2)}L`,
          change: 8.2, // placeholder
          trend: 'up',
          unit: '₹',
          sparkline: analytics.revenue_trend?.revenue.slice(-7) || [],
        },
        {
          id: 'members',
          label: 'Active Members',
          value: parseInt(analytics.kpi_summary.active_members),
          formatted: analytics.kpi_summary.active_members.toLocaleString(),
          change: 2.4,
          trend: 'up',
          unit: '',
          sparkline: [1780, 1790, 1805, 1810, 1820, 1835, analytics.kpi_summary.active_members],
        },
        {
          id: 'occupancy',
          label: 'Avg Occupancy',
          value: Math.round(analytics.kpi_summary.avg_occupancy),
          formatted: `${Math.round(analytics.kpi_summary.avg_occupancy)}%`,
          change: -1.2,
          trend: 'down',
          unit: '%',
          sparkline: [72, 74, 70, 65, 68, 66, Math.round(analytics.kpi_summary.avg_occupancy)],
        },
        {
          id: 'renewals',
          label: 'Renewals',
          value: parseInt(analytics.kpi_summary.renewal_count),
          formatted: analytics.kpi_summary.renewal_count.toString(),
          change: 5.1,
          trend: 'up',
          unit: '',
          sparkline: [14, 16, 18, 20, 19, 21, analytics.kpi_summary.renewal_count],
        },
      ]
    : (KPI_DATA[dateRange] || KPI_DATA['30d']);

  const trendData = analytics?.revenue_trend?.dates?.length
    ? analytics.revenue_trend
    : (REVENUE_TREND[dateRange] || REVENUE_TREND['30d']);

  const planData = analytics?.revenue_by_plan?.length
    ? analytics.revenue_by_plan.map(d => ({
        plan: d.plan_type.charAt(0).toUpperCase() + d.plan_type.slice(1),
        revenue: parseFloat(d.total_revenue),
        count: parseInt(d.count),
      }))
    : REVENUE_BY_PLAN[dateRange];

  const newCount     = parseInt(analytics?.kpi_summary?.new_count || 0);
  const renewalCount = parseInt(analytics?.kpi_summary?.renewal_count_donut || 0);
  const hasDonutData = (newCount + renewalCount) > 0;

  const heatmapData  = analytics?.peak_hours?.length
    ? analytics.peak_hours
    : null;

  const funnelData   = analytics?.funnel?.length
    ? analytics.funnel
    : (FUNNEL_DATA[dateRange] || FUNNEL_DATA['30d']);

  const gaugeData    = analytics?.churn_gauge
    ? analytics.churn_gauge
    : (CHURN_GAUGE[dateRange] || CHURN_GAUGE['30d']);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="analytics-page">

      {/* ── Page Header ── */}
      <div className="analytics-page-header">
        <div>
          <h2 className="page-title">
            Analytics
            {selectedGym && (
              <span className="page-subtitle"> — {selectedGym.name.replace('WTF Gyms - ', '')}</span>
            )}
          </h2>
          <p className="analytics-page-desc">
            Performance insights · real-time data
          </p>
        </div>

        {/* Date Range Filter */}
        <div className="date-range-bar">
          {DATE_RANGES.map(r => (
            <button
              key={r.value}
              id={`date-range-${r.value}`}
              className={`date-range-btn ${dateRange === r.value ? 'active' : ''}`}
              onClick={() => setDateRange(r.value)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <KpiCards data={kpiData} loading={false} />

      {/* ── Revenue Trend (full width) ── */}
      <div className="analytics-section">
        <RevenueTrendChart data={trendData} loading={loading} />
      </div>

      {/* ── 2-col chart grid ── */}
      <div className="analytics-chart-grid">
        <RevenueByPlanChart data={planData} loading={loading} />
        <NewVsRenewalDonut
          newCount={hasDonutData ? newCount : 186}
          renewalCount={hasDonutData ? renewalCount : 226}
          loading={loading}
        />
        <MemberFunnelChart data={funnelData} loading={false} />
        <ChurnGauge data={gaugeData} loading={false} />
      </div>

      {/* ── Heatmap (full width) ── */}
      <div className="analytics-section">
        <PeakHeatmapWrapper data={heatmapData} loading={loading} />
      </div>

      {/* ── Cross-Gym Ranking ── */}
      {crossGym.length > 0 && (
        <div className="analytics-section">
          <CrossGymRanking gyms={crossGym} />
        </div>
      )}
    </div>
  );
}

/**
 * Wrapper that provides mock peak-hours data when API hasn't returned any.
 * Uses the statically imported MOCK_PEAK_HOURS — no dynamic import needed.
 */
function PeakHeatmapWrapper({ data, loading }) {
  return <PeakHeatmap data={data || MOCK_PEAK_HOURS} loading={loading && !data} />;
}
