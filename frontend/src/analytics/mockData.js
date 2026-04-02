/**
 * mockData.js — Centralized mock data for WTF LivePulse Analytics
 * All data is realistic for a multi-location gym chain in India.
 * Replace individual sections with real API calls as needed.
 */

// ─── KPI Summary Cards ────────────────────────────────────────────────────────
// Each item: { label, value, formatted, change (%), trend ('up'|'down'), sparkline[] }
export const KPI_DATA = {
  '7d': [
    {
      id: 'revenue',
      label: 'Total Revenue',
      value: 284500,
      formatted: '₹2.84L',
      change: 12.4,
      trend: 'up',
      unit: '₹',
      sparkline: [18000, 22000, 19500, 26000, 24000, 29000, 31000],
    },
    {
      id: 'members',
      label: 'Active Members',
      value: 1842,
      formatted: '1,842',
      change: 3.1,
      trend: 'up',
      unit: '',
      sparkline: [1780, 1790, 1805, 1810, 1820, 1835, 1842],
    },
    {
      id: 'occupancy',
      label: 'Avg Occupancy',
      value: 68,
      formatted: '68%',
      change: -4.2,
      trend: 'down',
      unit: '%',
      sparkline: [72, 74, 70, 65, 68, 66, 68],
    },
    {
      id: 'renewals',
      label: 'Renewals',
      value: 127,
      formatted: '127',
      change: 8.6,
      trend: 'up',
      unit: '',
      sparkline: [14, 16, 18, 20, 19, 21, 19],
    },
  ],
  '30d': [
    {
      id: 'revenue',
      label: 'Total Revenue',
      value: 1124000,
      formatted: '₹11.24L',
      change: 18.7,
      trend: 'up',
      unit: '₹',
      sparkline: [32000, 36000, 34000, 40000, 38000, 42000, 44000, 41000, 46000, 48000, 45000, 50000, 52000, 49000, 54000, 56000, 53000, 58000, 57000, 60000, 59000, 62000, 61000, 63000, 65000, 64000, 67000, 66000, 68000, 70000],
      sparklineCompact: [32000, 36000, 40000, 44000, 48000, 52000, 56000, 60000, 64000, 68000, 70000, 75000, 78000, 82000, 86000],
    },
    {
      id: 'members',
      label: 'Active Members',
      value: 1842,
      formatted: '1,842',
      change: 9.8,
      trend: 'up',
      unit: '',
      sparkline: [1680, 1700, 1720, 1740, 1755, 1770, 1790, 1800, 1815, 1825, 1830, 1840, 1842, 1838, 1842],
    },
    {
      id: 'occupancy',
      label: 'Avg Occupancy',
      value: 71,
      formatted: '71%',
      change: 2.1,
      trend: 'up',
      unit: '%',
      sparkline: [65, 66, 68, 70, 69, 71, 72, 73, 71, 70, 72, 73, 72, 71, 71],
    },
    {
      id: 'renewals',
      label: 'Renewals',
      value: 412,
      formatted: '412',
      change: 14.2,
      trend: 'up',
      unit: '',
      sparkline: [28, 32, 35, 38, 35, 40, 42, 44, 40, 43, 46, 48, 45, 47, 42],
    },
  ],
  '90d': [
    {
      id: 'revenue',
      label: 'Total Revenue',
      value: 3248000,
      formatted: '₹32.48L',
      change: 24.3,
      trend: 'up',
      unit: '₹',
      sparkline: [85000, 92000, 98000, 105000, 112000, 118000, 124000, 132000, 138000, 144000, 150000, 158000, 165000, 170000, 175000],
    },
    {
      id: 'members',
      label: 'Active Members',
      value: 1842,
      formatted: '1,842',
      change: 19.6,
      trend: 'up',
      unit: '',
      sparkline: [1540, 1570, 1605, 1640, 1670, 1700, 1730, 1760, 1790, 1810, 1820, 1832, 1840, 1842, 1842],
    },
    {
      id: 'occupancy',
      label: 'Avg Occupancy',
      value: 69,
      formatted: '69%',
      change: -1.4,
      trend: 'down',
      unit: '%',
      sparkline: [71, 70, 72, 69, 68, 70, 71, 68, 67, 69, 70, 68, 69, 70, 69],
    },
    {
      id: 'renewals',
      label: 'Renewals',
      value: 1184,
      formatted: '1,184',
      change: 31.2,
      trend: 'up',
      unit: '',
      sparkline: [75, 82, 88, 94, 98, 104, 110, 115, 118, 122, 125, 128, 130, 135, 140],
    },
  ],
};

// ─── Revenue Trend (Area Chart) ───────────────────────────────────────────────
export const REVENUE_TREND = {
  '7d': {
    dates: ['Mar 26', 'Mar 27', 'Mar 28', 'Mar 29', 'Mar 30', 'Mar 31', 'Apr 1'],
    revenue: [18200, 22400, 19800, 26100, 24600, 29200, 31400],
    checkins: [142, 168, 155, 198, 182, 215, 228],
  },
  '30d': {
    dates: Array.from({ length: 30 }, (_, i) => {
      const d = new Date('2026-03-02');
      d.setDate(d.getDate() + i);
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    }),
    revenue: [
      32000, 28500, 35000, 31000, 38000, 42000, 39000,
      44000, 41000, 46000, 48000, 45000, 52000, 49000,
      54000, 56000, 53000, 58000, 57000, 60000, 59000,
      62000, 61000, 63000, 65000, 64000, 67000, 66000,
      68000, 70000,
    ],
    checkins: [
      145, 132, 158, 141, 172, 185, 178,
      192, 181, 204, 210, 198, 220, 215,
      228, 235, 224, 241, 238, 250, 245,
      258, 252, 262, 270, 265, 278, 272,
      285, 294,
    ],
  },
  '90d': {
    dates: Array.from({ length: 30 }, (_, i) => {
      const d = new Date('2025-12-01');
      d.setDate(d.getDate() + i * 3);
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    }),
    revenue: [
      75000, 82000, 88000, 95000, 102000, 108000, 115000,
      122000, 128000, 135000, 142000, 148000, 155000, 162000,
      168000, 175000, 182000, 188000, 195000, 202000, 208000,
      215000, 222000, 228000, 235000, 240000, 248000, 255000,
      262000, 270000,
    ],
    checkins: [
      380, 412, 428, 445, 460, 478, 495,
      510, 525, 542, 558, 572, 588, 605,
      620, 635, 652, 668, 682, 698, 714,
      728, 744, 758, 775, 788, 804, 818,
      834, 850,
    ],
  },
};

// ─── Revenue by Plan (Grouped Bar) ───────────────────────────────────────────
export const REVENUE_BY_PLAN = {
  '7d': [
    { plan: 'Monthly', revenue: 48200, count: 62 },
    { plan: 'Quarterly', revenue: 124500, count: 48 },
    { plan: 'Annual', revenue: 111800, count: 17 },
  ],
  '30d': [
    { plan: 'Monthly', revenue: 186400, count: 241 },
    { plan: 'Quarterly', revenue: 498000, count: 192 },
    { plan: 'Annual', revenue: 439600, count: 67 },
  ],
  '90d': [
    { plan: 'Monthly', revenue: 542000, count: 701 },
    { plan: 'Quarterly', revenue: 1458000, count: 561 },
    { plan: 'Annual', revenue: 1248000, count: 192 },
  ],
};

// ─── New vs Renewal Donut ─────────────────────────────────────────────────────
export const NEW_VS_RENEWAL = {
  '7d': { new_count: 48, renewal_count: 79 },
  '30d': { new_count: 186, renewal_count: 226 },
  '90d': { new_count: 524, renewal_count: 660 },
};

// ─── Peak Hours Heatmap ───────────────────────────────────────────────────────
// day_of_week: 0=Sun … 6=Sat, hour_of_day: 6–22
export const PEAK_HOURS = (() => {
  const DAYS = [0, 1, 2, 3, 4, 5, 6];
  const HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];

  const peaks = {
    0: { 9: 62, 10: 74, 11: 68, 12: 45, 17: 85, 18: 92, 19: 78, 20: 55 },
    1: { 6: 48, 7: 82, 8: 98, 17: 112, 18: 128, 19: 115, 20: 88, 21: 54 },
    2: { 6: 52, 7: 85, 8: 104, 17: 118, 18: 134, 19: 122, 20: 94, 21: 60 },
    3: { 6: 45, 7: 78, 8: 96, 17: 108, 18: 126, 19: 112, 20: 88, 21: 52 },
    4: { 6: 58, 7: 90, 8: 112, 17: 124, 18: 142, 19: 128, 20: 98, 21: 64 },
    5: { 6: 68, 7: 95, 8: 118, 17: 135, 18: 158, 19: 144, 20: 112, 21: 75 },
    6: { 8: 58, 9: 75, 10: 88, 11: 78, 12: 52, 17: 95, 18: 108, 19: 88, 20: 65 },
  };

  return DAYS.flatMap(day =>
    HOURS.map(hour => ({
      day_of_week: day,
      hour_of_day: hour,
      checkin_count: peaks[day]?.[hour] || Math.floor(Math.random() * 15),
    }))
  );
})();

// ─── Member Acquisition Funnel ────────────────────────────────────────────────
export const FUNNEL_DATA = {
  '7d': [
    { stage: 'Leads', value: 380, pct: 100 },
    { stage: 'Trial Visits', value: 215, pct: 56.6 },
    { stage: 'New Members', value: 48, pct: 12.6 },
    { stage: 'Active (30d)', value: 38, pct: 10.0 },
    { stage: 'Renewed', value: 12, pct: 3.2 },
  ],
  '30d': [
    { stage: 'Leads', value: 1420, pct: 100 },
    { stage: 'Trial Visits', value: 824, pct: 58.0 },
    { stage: 'New Members', value: 186, pct: 13.1 },
    { stage: 'Active (30d)', value: 152, pct: 10.7 },
    { stage: 'Renewed', value: 58, pct: 4.1 },
  ],
  '90d': [
    { stage: 'Leads', value: 4200, pct: 100 },
    { stage: 'Trial Visits', value: 2460, pct: 58.6 },
    { stage: 'New Members', value: 524, pct: 12.5 },
    { stage: 'Active (30d)', value: 418, pct: 9.95 },
    { stage: 'Renewed', value: 168, pct: 4.0 },
  ],
};

// ─── Churn Risk Gauge ─────────────────────────────────────────────────────────
// churnPct: % of active members flagged at-risk
export const CHURN_GAUGE = {
  '7d': { churnPct: 8.4, criticalCount: 42, highCount: 113, totalAtRisk: 155, totalMembers: 1842 },
  '30d': { churnPct: 8.4, criticalCount: 42, highCount: 113, totalAtRisk: 155, totalMembers: 1842 },
  '90d': { churnPct: 8.4, criticalCount: 42, highCount: 113, totalAtRisk: 155, totalMembers: 1842 },
};
