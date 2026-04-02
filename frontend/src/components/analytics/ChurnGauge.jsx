/**
 * ChurnGauge.jsx — Radial gauge showing % of members at churn risk.
 * Features: color-coded arc (green→yellow→red), center stat, breakdown pills.
 * Props:
 *   data: { churnPct, criticalCount, highCount, totalAtRisk, totalMembers }
 *   loading: boolean
 */
import ReactECharts from 'echarts-for-react';
import {
  TOOLTIP_STYLE,
  COLOR_SUCCESS, COLOR_WARNING, COLOR_DANGER,
  COLOR_TEXT, COLOR_MUTED, COLOR_CARD, COLOR_BORDER,
  formatNumber,
} from '../../analytics/chartConfig';

export default function ChurnGauge({ data, loading = false }) {
  if (loading) {
    return (
      <div className="analytics-card">
        <div className="skeleton-chart-title skeleton-line w40" />
        <div className="skeleton-chart" />
      </div>
    );
  }

  const churnPct      = data?.churnPct ?? 0;
  const criticalCount = data?.criticalCount ?? 0;
  const highCount     = data?.highCount ?? 0;
  const totalAtRisk   = data?.totalAtRisk ?? 0;
  const totalMembers  = data?.totalMembers ?? 0;

  // Arc color thresholds
  const arcColor = churnPct < 5 ? COLOR_SUCCESS : churnPct < 15 ? COLOR_WARNING : COLOR_DANGER;

  const option = {
    backgroundColor: 'transparent',
    series: [
      {
        name: 'Churn Risk',
        type: 'gauge',
        center: ['50%', '62%'],
        radius: '88%',
        startAngle: 210,
        endAngle: -30,
        min: 0,
        max: 30,
        splitNumber: 6,
        progress: {
          show: true,
          width: 16,
          roundCap: true,
          itemStyle: {
            color: {
              type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
              colorStops: [
                { offset: 0, color: COLOR_SUCCESS },
                { offset: 0.5, color: COLOR_WARNING },
                { offset: 1, color: COLOR_DANGER },
              ],
            },
          },
        },
        axisLine: {
          roundCap: true,
          lineStyle: {
            width: 16,
            color: [[1, 'rgba(255,255,255,0.06)']],
          },
        },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: {
          distance: 22,
          color: COLOR_MUTED,
          fontSize: 10,
          formatter: v => (v % 10 === 0 ? `${v}%` : ''),
        },
        pointer: { show: false },
        anchor: { show: false },
        detail: {
          valueAnimation: true,
          formatter: '{value}%',
          color: churnPct >= 15 ? COLOR_DANGER : churnPct >= 5 ? COLOR_WARNING : COLOR_SUCCESS,
          fontSize: 28,
          fontWeight: 700,
          fontFamily: "'JetBrains Mono', monospace",
          offsetCenter: [0, '-12%'],
        },
        title: {
          show: true,
          color: COLOR_MUTED,
          fontSize: 12,
          offsetCenter: [0, '14%'],
          text: 'At-Risk Rate',
        },
        data: [{ value: parseFloat(churnPct.toFixed(1)) }],
        animationDuration: 1200,
        animationEasing: 'cubicOut',
      },
    ],
  };

  return (
    <div className="analytics-card">
      <h3 className="chart-title">Churn Risk Overview</h3>
      <ReactECharts
        option={option}
        style={{ height: 220, width: '100%' }}
        opts={{ renderer: 'canvas' }}
        notMerge={true}
      />
      {/* Breakdown pills */}
      <div className="churn-gauge-breakdown">
        <div className="churn-gauge-pill" style={{ background: COLOR_DANGER + '18', color: COLOR_DANGER }}>
          <span className="cgp-dot" style={{ background: COLOR_DANGER }} />
          <span className="cgp-label">Critical</span>
          <span className="cgp-val">{formatNumber(criticalCount)}</span>
        </div>
        <div className="churn-gauge-pill" style={{ background: COLOR_WARNING + '18', color: COLOR_WARNING }}>
          <span className="cgp-dot" style={{ background: COLOR_WARNING }} />
          <span className="cgp-label">High Risk</span>
          <span className="cgp-val">{formatNumber(highCount)}</span>
        </div>
        <div className="churn-gauge-pill" style={{ background: 'rgba(255,255,255,0.05)', color: COLOR_MUTED }}>
          <span className="cgp-label">Total at Risk</span>
          <span className="cgp-val" style={{ color: '#E2E8F0' }}>
            {formatNumber(totalAtRisk)} / {formatNumber(totalMembers)}
          </span>
        </div>
      </div>
    </div>
  );
}
