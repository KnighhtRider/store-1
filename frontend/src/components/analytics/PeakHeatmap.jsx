/**
 * PeakHeatmap.jsx — ECharts calendar/heatmap for gym peak hours.
 * X-axis: days of week (Sun–Sat), Y-axis: hours (06:00–22:00)
 * Features: visualMap color scale, hover tooltip, animated fill.
 * Props:
 *   data: array of { day_of_week, hour_of_day, checkin_count }
 *   loading: boolean
 */
import ReactECharts from 'echarts-for-react';
import {
  TOOLTIP_STYLE, COLOR_ACCENT, COLOR_CARD, COLOR_MUTED, COLOR_BORDER,
} from '../../analytics/chartConfig';

const DAYS  = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 17 }, (_, i) => `${String(i + 6).padStart(2, '0')}:00`);

export default function PeakHeatmap({ data = [], loading = false }) {
  if (loading) {
    return (
      <div className="analytics-card analytics-card--wide">
        <div className="skeleton-chart-title skeleton-line w40" />
        <div className="skeleton-chart" />
      </div>
    );
  }

  // Build [day, hour, count] triples for ECharts heatmap
  const seriesData = data.map(d => [
    d.day_of_week,
    d.hour_of_day - 6, // offset to 0-indexed for HOURS array
    parseInt(d.checkin_count) || 0,
  ]);

  const maxVal = Math.max(...seriesData.map(d => d[2]), 1);

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      ...TOOLTIP_STYLE,
      formatter(p) {
        const day   = DAYS[p.data[0]];
        const hour  = HOURS[p.data[1]];
        const count = p.data[2];
        return `
          <div style="font-weight:600;margin-bottom:4px">${day} ${hour}</div>
          <div style="font-size:18px;font-weight:700;color:${COLOR_ACCENT}">${count}</div>
          <div style="color:#94A3B8;font-size:11px">check-ins</div>
        `;
      },
    },
    grid: { top: 32, right: 120, bottom: 48, left: 56 },
    xAxis: {
      type: 'category',
      data: DAYS,
      splitArea: { show: true, areaStyle: { color: ['transparent', 'transparent'] } },
      axisLine: { lineStyle: { color: COLOR_BORDER } },
      axisTick: { show: false },
      axisLabel: { color: '#94A3B8', fontSize: 12, fontWeight: 600 },
    },
    yAxis: {
      type: 'category',
      data: HOURS,
      splitArea: { show: true, areaStyle: { color: ['transparent', 'transparent'] } },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: COLOR_MUTED, fontSize: 10, fontFamily: "'JetBrains Mono', monospace" },
    },
    visualMap: {
      min: 0,
      max: maxVal,
      calculable: false,
      orient: 'vertical',
      right: 12,
      top: 'center',
      itemHeight: 160,
      text: ['High', 'Low'],
      textStyle: { color: COLOR_MUTED, fontSize: 10 },
      inRange: {
        color: [
          'rgba(0,194,255,0.06)',
          'rgba(0,194,255,0.20)',
          'rgba(0,194,255,0.42)',
          'rgba(0,194,255,0.65)',
          COLOR_ACCENT,
        ],
      },
      outOfRange: { color: ['rgba(255,255,255,0.03)'] },
    },
    series: [
      {
        name: 'Check-ins',
        type: 'heatmap',
        data: seriesData,
        label: {
          show: false,
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 8,
            shadowColor: COLOR_ACCENT + '60',
          },
        },
        itemStyle: {
          borderColor: COLOR_CARD,
          borderWidth: 2,
          borderRadius: 4,
        },
        animationDuration: 800,
        animationEasing: 'cubicOut',
      },
    ],
  };

  return (
    <div className="analytics-card analytics-card--wide">
      <h3 className="chart-title">Peak Hours Heatmap</h3>
      <ReactECharts
        option={option}
        style={{ height: 310, width: '100%' }}
        opts={{ renderer: 'canvas' }}
        notMerge={true}
      />
    </div>
  );
}
