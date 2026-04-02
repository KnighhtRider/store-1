/**
 * NewVsRenewalDonut.jsx — Donut pie chart for new vs renewal memberships.
 * Features: center total label, right-side legend, hover animation, ECharts.
 * Props:
 *   newCount: number
 *   renewalCount: number
 *   loading: boolean
 */
import ReactECharts from 'echarts-for-react';
import {
  TOOLTIP_STYLE, COLOR_ACCENT, COLOR_PURPLE,
  COLOR_TEXT, COLOR_MUTED, COLOR_CARD,
  formatNumber,
} from '../../analytics/chartConfig';

const PIE_COLORS = [COLOR_ACCENT, COLOR_PURPLE];

export default function NewVsRenewalDonut({ newCount = 0, renewalCount = 0, loading = false }) {
  if (loading) {
    return (
      <div className="analytics-card">
        <div className="skeleton-chart-title skeleton-line w40" />
        <div className="skeleton-chart" />
      </div>
    );
  }

  const total = newCount + renewalCount;

  const pieData = [
    { name: 'New Members', value: newCount },
    { name: 'Renewals', value: renewalCount },
  ];

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      ...TOOLTIP_STYLE,
      trigger: 'item',
      formatter(p) {
        return `
          <div style="font-weight:600;margin-bottom:4px">${p.name}</div>
          <div style="font-size:16px;font-weight:700;color:${p.color}">${formatNumber(p.value)}</div>
          <div style="color:#94A3B8;font-size:12px;margin-top:2px">${p.percent.toFixed(1)}% of total</div>
        `;
      },
    },
    legend: {
      orient: 'vertical',
      right: 16,
      top: 'center',
      textStyle: { color: COLOR_MUTED, fontSize: 12 },
      itemWidth: 10,
      itemHeight: 10,
      borderRadius: 50,
      formatter(name) {
        const item = pieData.find(d => d.name === name);
        return `${name}  {bold|${formatNumber(item?.value ?? 0)}}`;
      },
      rich: {
        bold: { fontWeight: 700, fontSize: 13, color: COLOR_TEXT },
      },
    },
    graphic: [
      {
        type: 'text',
        left: '38%',
        top: '43%',
        style: {
          text: formatNumber(total),
          textAlign: 'center',
          fill: COLOR_TEXT,
          fontSize: 22,
          fontWeight: 700,
          fontFamily: "'JetBrains Mono', monospace",
        },
      },
      {
        type: 'text',
        left: '38%',
        top: '57%',
        style: {
          text: 'total',
          textAlign: 'center',
          fill: COLOR_MUTED,
          fontSize: 12,
          fontFamily: "'Inter', sans-serif",
        },
      },
    ],
    series: [
      {
        name: 'Membership',
        type: 'pie',
        radius: ['50%', '72%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        label: { show: false },
        labelLine: { show: false },
        emphasis: {
          scale: true,
          scaleSize: 6,
          itemStyle: {
            shadowBlur: 16,
            shadowColor: 'rgba(0,0,0,0.4)',
          },
        },
        data: pieData.map((d, i) => ({
          ...d,
          itemStyle: {
            color: {
              type: 'linear', x: 0, y: 0, x2: 1, y2: 1,
              colorStops: [
                { offset: 0, color: PIE_COLORS[i] },
                { offset: 1, color: PIE_COLORS[i] + 'AA' },
              ],
            },
            borderColor: COLOR_CARD,
            borderWidth: 3,
          },
        })),
        animationType: 'expansion',
        animationDuration: 900,
        animationEasing: 'circularOut',
      },
    ],
  };

  if (total === 0) {
    return (
      <div className="analytics-card">
        <h3 className="chart-title">New vs Renewal</h3>
        <div className="chart-empty">No payment data for this period</div>
      </div>
    );
  }

  return (
    <div className="analytics-card">
      <h3 className="chart-title">New vs Renewal</h3>
      <ReactECharts
        option={option}
        style={{ height: 240, width: '100%' }}
        opts={{ renderer: 'canvas' }}
        notMerge={true}
      />
    </div>
  );
}
