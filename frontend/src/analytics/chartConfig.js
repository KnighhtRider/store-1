/**
 * chartConfig.js — Shared ECharts configuration for WTF LivePulse Analytics
 * Import PALETTE and ECHARTS_THEME into every chart component.
 */

// ─── Shared Color Palette ─────────────────────────────────────────────────────
export const PALETTE = [
  '#00C2FF', // cyan accent
  '#7C3AED', // purple
  '#00D084', // green
  '#FFD700', // gold
  '#FF6B6B', // coral
  '#F59E0B', // amber
  '#3B82F6', // blue
];

// Individual semantic colors
export const COLOR_ACCENT  = '#00C2FF';
export const COLOR_SUCCESS = '#00D084';
export const COLOR_WARNING = '#FFD700';
export const COLOR_DANGER  = '#FF4757';
export const COLOR_PURPLE  = '#7C3AED';
export const COLOR_MUTED   = '#64748B';
export const COLOR_TEXT    = '#E2E8F0';
export const COLOR_BORDER  = '#334155';
export const COLOR_CARD    = '#1A1A2E';

// ─── Base ECharts option overrides ───────────────────────────────────────────
// Spread this into every chart's `option` to ensure consistent dark styling.
export const ECHARTS_BASE = {
  backgroundColor: 'transparent',
  textStyle: {
    fontFamily: "'Inter', -apple-system, sans-serif",
    color: COLOR_TEXT,
  },
  grid: {
    top: 20,
    right: 16,
    bottom: 32,
    left: 16,
    containLabel: true,
  },
};

// ─── Shared tooltip style ─────────────────────────────────────────────────────
export const TOOLTIP_STYLE = {
  backgroundColor: COLOR_CARD,
  borderColor: COLOR_BORDER,
  borderWidth: 1,
  borderRadius: 10,
  padding: [10, 14],
  textStyle: {
    color: COLOR_TEXT,
    fontSize: 13,
    fontFamily: "'Inter', -apple-system, sans-serif",
  },
  extraCssText: 'box-shadow: 0 8px 24px rgba(0,0,0,0.5);',
};

// ─── Shared axis styling ──────────────────────────────────────────────────────
export const AXIS_STYLE = {
  axisLine: { lineStyle: { color: COLOR_BORDER } },
  axisTick: { show: false },
  axisLabel: { color: COLOR_MUTED, fontSize: 11 },
  splitLine: { lineStyle: { color: 'rgba(51,65,85,0.3)', type: 'dashed' } },
};

// ─── INR Formatter ───────────────────────────────────────────────────────────
/**
 * Format a number as Indian Rupees with L/K suffixes.
 * @param {number} n
 * @param {boolean} compact - if true, always use short form
 */
export function formatINR(n, compact = false) {
  const v = Math.round(n);
  if (v >= 10000000) return '₹' + (v / 10000000).toFixed(1) + 'Cr';
  if (v >= 100000)   return '₹' + (v / 100000).toFixed(1) + 'L';
  if (v >= 1000)     return '₹' + (v / 1000).toFixed(1) + 'K';
  return '₹' + v.toLocaleString('en-IN');
}

/**
 * Full Indian number format: ₹1,12,500
 */
export function formatINRFull(n) {
  const v = Math.round(n);
  const str = v.toString();
  const last3 = str.slice(-3);
  const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return rest ? '₹' + rest + ',' + last3 : '₹' + last3;
}

/**
 * Format a number with commas (no currency symbol)
 */
export function formatNumber(n) {
  return Number(n).toLocaleString('en-IN');
}
