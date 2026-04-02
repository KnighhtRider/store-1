/**
 * MemberFunnelChart.jsx — Conversion funnel: Lead → Trial → Joined → Active → Renewed.
 * Features: gradient fills per stage, conversion % label on each step.
 * Props:
 *   data: FUNNEL_DATA[dateRange] — [{ stage, value, pct }]
 *   loading: boolean
 */
import ReactECharts from 'echarts-for-react';
import {
  TOOLTIP_STYLE, COLOR_TEXT, COLOR_MUTED, COLOR_BORDER, COLOR_CARD,
  PALETTE, formatNumber,
} from '../../analytics/chartConfig';

const FUNNEL_PALETTE = [
  '#00C2FF', // Leads
  '#3B82F6', // Trial
  '#7C3AED', // Joined
  '#00D084', // Active
  '#FFD700', // Renewed
];

export default function MemberFunnelChart({ data = [], loading = false }) {
  if (loading) {
    return (
      <div className="analytics-card">
        <div className="skeleton-chart-title skeleton-line w40" />
        <div className="skeleton-chart" />
      </div>
    );
  }

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      ...TOOLTIP_STYLE,
      trigger: 'item',
      formatter(p) {
        const raw = data.find(d => d.stage === p.name);
        return `
          <div style="font-weight:600;margin-bottom:4px">${p.name}</div>
          <div style="font-size:18px;font-weight:700;color:${p.color}">${formatNumber(p.value)}</div>
          <div style="color:#94A3B8;font-size:12px;margin-top:2px">
            ${raw?.pct?.toFixed(1) ?? 100}% conversion from top
          </div>
        `;
      },
    },
    series: [
      {
        name: 'Member Funnel',
        type: 'funnel',
        left: '8%',
        right: '8%',
        top: 16,
        bottom: 16,
        width: '84%',
        min: 0,
        max: data[0]?.value || 100,
        minSize: '20%',
        maxSize: '100%',
        sort: 'descending',
        gap: 4,
        label: {
          show: true,
          position: 'inside',
          color: '#fff',
          fontSize: 13,
          fontWeight: 600,
          formatter(p) {
            const raw = data.find(d => d.stage === p.name);
            return `${p.name}\n${formatNumber(p.value)}  (${raw?.pct?.toFixed(1) ?? 100}%)`;
          },
        },
        labelLine: { show: false },
        emphasis: {
          label: { fontSize: 14 },
          itemStyle: {
            shadowBlur: 16,
            shadowColor: 'rgba(0,0,0,0.4)',
          },
        },
        data: data.map((d, i) => ({
          name: d.stage,
          value: d.value,
          itemStyle: {
            color: {
              type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
              colorStops: [
                { offset: 0, color: FUNNEL_PALETTE[i % FUNNEL_PALETTE.length] + 'CC' },
                { offset: 1, color: FUNNEL_PALETTE[i % FUNNEL_PALETTE.length] },
              ],
            },
            borderColor: COLOR_CARD,
            borderWidth: 2,
          },
        })),
        animationType: 'expansion',
        animationDuration: 1000,
        animationEasing: 'cubicOut',
      },
    ],
  };

  return (
    <div className="analytics-card">
      <h3 className="chart-title">Member Acquisition Funnel</h3>
      <ReactECharts
        option={option}
        style={{ height: 300, width: '100%' }}
        opts={{ renderer: 'canvas' }}
        notMerge={true}
      />
    </div>
  );
}
