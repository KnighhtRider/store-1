/**
 * RevenueByPlanChart.jsx — Grouped bar chart comparing revenue across plan types.
 * Features: rounded bar tops, hover highlight, formatted INR tooltip.
 * Props:
 *   data: REVENUE_BY_PLAN[dateRange] — [{ plan, revenue, count }]
 *   apiData: raw API data array (optional, overrides mockData)
 *   loading: boolean
 */
import ReactECharts from 'echarts-for-react';
import {
  ECHARTS_BASE, TOOLTIP_STYLE, AXIS_STYLE,
  PALETTE, COLOR_CARD, COLOR_BORDER, COLOR_TEXT, COLOR_MUTED,
  formatINRFull, formatINR,
} from '../../analytics/chartConfig';

export default function RevenueByPlanChart({ data = [], loading = false }) {
  if (loading) {
    return (
      <div className="analytics-card">
        <div className="skeleton-chart-title skeleton-line w40" />
        <div className="skeleton-chart" />
      </div>
    );
  }

  const plans   = data.map(d => d.plan);
  const revenue = data.map(d => d.revenue || d.total_revenue || 0);
  const counts  = data.map(d => d.count);

  const option = {
    ...ECHARTS_BASE,
    tooltip: {
      ...TOOLTIP_STYLE,
      trigger: 'axis',
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(0,194,255,0.06)' } },
      formatter(params) {
        const p = params[0];
        const idx = p.dataIndex;
        return `
          <div style="font-weight:600;margin-bottom:6px">${p.name} Plan</div>
          <div style="color:${PALETTE[idx % PALETTE.length]};font-size:16px;font-weight:700">${formatINRFull(p.value)}</div>
          <div style="color:#94A3B8;font-size:12px;margin-top:4px">${counts[idx]} payments</div>
        `;
      },
    },
    xAxis: {
      type: 'category',
      data: plans,
      ...AXIS_STYLE,
      axisLabel: { color: '#94A3B8', fontSize: 12, fontWeight: 500 },
    },
    yAxis: {
      type: 'value',
      ...AXIS_STYLE,
      axisLabel: {
        color: COLOR_MUTED,
        fontSize: 11,
        formatter: v => formatINR(v),
      },
    },
    series: [
      {
        name: 'Revenue',
        type: 'bar',
        data: revenue.map((val, i) => ({
          value: val,
          itemStyle: {
            color: {
              type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: PALETTE[i % PALETTE.length] },
                { offset: 1, color: PALETTE[i % PALETTE.length] + '55' },
              ],
            },
            borderRadius: [8, 8, 0, 0],
          },
          emphasis: {
            itemStyle: {
              color: {
                type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [
                  { offset: 0, color: PALETTE[i % PALETTE.length] },
                  { offset: 1, color: PALETTE[i % PALETTE.length] + '88' },
                ],
              },
              borderRadius: [8, 8, 0, 0],
              shadowBlur: 12,
              shadowColor: PALETTE[i % PALETTE.length] + '60',
            },
          },
        })),
        barMaxWidth: 64,
        label: {
          show: true,
          position: 'top',
          color: COLOR_MUTED,
          fontSize: 11,
          formatter: p => formatINR(p.value),
        },
        animationDuration: 1000,
        animationEasing: 'elasticOut',
      },
    ],
  };

  return (
    <div className="analytics-card">
      <h3 className="chart-title">Revenue by Plan Type</h3>
      <ReactECharts
        option={option}
        style={{ height: 240, width: '100%' }}
        opts={{ renderer: 'canvas' }}
        notMerge={true}
      />
    </div>
  );
}
