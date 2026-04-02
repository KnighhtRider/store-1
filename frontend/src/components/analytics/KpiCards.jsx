/**
 * KpiCards.jsx — 4-up KPI summary cards with ECharts sparklines.
 * Each card shows: metric value, % change badge (up/down), trend sparkline.
 * Props:
 *   data: KPI_DATA[dateRange] array
 *   loading: boolean
 */
import ReactECharts from 'echarts-for-react';
import { PALETTE, COLOR_SUCCESS, COLOR_DANGER, COLOR_MUTED, COLOR_TEXT } from '../../analytics/chartConfig';

const TREND_COLORS = {
  up: COLOR_SUCCESS,
  down: COLOR_DANGER,
};

function SparklineChart({ data, trend }) {
  const color = TREND_COLORS[trend] || COLOR_SUCCESS;
  const option = {
    backgroundColor: 'transparent',
    grid: { top: 2, right: 2, bottom: 2, left: 2 },
    xAxis: { type: 'category', show: false },
    yAxis: { type: 'value', show: false },
    series: [
      {
        type: 'line',
        data,
        smooth: true,
        symbol: 'none',
        lineStyle: { color, width: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: color + '50' },
              { offset: 1, color: color + '05' },
            ],
          },
        },
        animation: true,
        animationDuration: 1000,
        animationEasing: 'cubicOut',
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: 48, width: '100%' }}
      opts={{ renderer: 'canvas' }}
    />
  );
}

function KpiCard({ item }) {
  const isUp = item.trend === 'up';
  const color = isUp ? COLOR_SUCCESS : COLOR_DANGER;
  const arrow = isUp ? '▲' : '▼';

  return (
    <div className="kpi-card">
      <div className="kpi-top">
        <span className="kpi-label">{item.label}</span>
        <span className="kpi-badge" style={{ color, background: color + '18' }}>
          {arrow} {Math.abs(item.change).toFixed(1)}%
        </span>
      </div>
      <div className="kpi-value" style={{ color: COLOR_TEXT }}>
        {item.formatted}
      </div>
      <div className="kpi-sparkline">
        <SparklineChart data={item.sparkline} trend={item.trend} />
      </div>
      <div className="kpi-footer" style={{ color: COLOR_MUTED }}>
        vs previous period
      </div>
    </div>
  );
}

export default function KpiCards({ data = [], loading = false }) {
  if (loading) {
    return (
      <div className="kpi-grid">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="kpi-card skeleton-card">
            <div className="skeleton-line w60" />
            <div className="skeleton-line w40" style={{ height: 32, marginTop: 8 }} />
            <div className="skeleton-line w80" style={{ height: 48, marginTop: 8 }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="kpi-grid">
      {data.map(item => <KpiCard key={item.id} item={item} />)}
    </div>
  );
}
