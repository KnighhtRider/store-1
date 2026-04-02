/**
 * RevenueTrendChart.jsx — Smooth area/line chart for daily revenue & check-ins.
 * Features: gradient fill, crosshair tooltip, dual Y-axis, animated on mount.
 * Props:
 *   data: REVENUE_TREND[dateRange] — { dates[], revenue[], checkins[] }
 *   loading: boolean
 */
import ReactECharts from 'echarts-for-react';
import {
  ECHARTS_BASE, TOOLTIP_STYLE, AXIS_STYLE,
  COLOR_ACCENT, COLOR_SUCCESS, COLOR_CARD, COLOR_BORDER,
  formatINRFull,
} from '../../analytics/chartConfig';

export default function RevenueTrendChart({ data, loading = false }) {
  if (loading) {
    return (
      <div className="analytics-card">
        <div className="skeleton-chart-title skeleton-line w40" />
        <div className="skeleton-chart" />
      </div>
    );
  }

  const dates   = data?.dates   || [];
  const revenue = data?.revenue || [];
  const checkins = data?.checkins || [];

  const option = {
    ...ECHARTS_BASE,
    grid: { top: 28, right: 56, bottom: 36, left: 16, containLabel: true },
    tooltip: {
      ...TOOLTIP_STYLE,
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        crossStyle: { color: COLOR_ACCENT + '60' },
        lineStyle: { color: COLOR_ACCENT + '40', type: 'dashed' },
      },
      formatter(params) {
        const [rev, chk] = params;
        return `
          <div style="font-weight:600;margin-bottom:6px;font-size:13px">${rev.axisValue}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
            <span style="width:10px;height:10px;border-radius:50%;background:${COLOR_ACCENT};display:inline-block"></span>
            Revenue: <strong>${formatINRFull(rev.value)}</strong>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <span style="width:10px;height:10px;border-radius:50%;background:${COLOR_SUCCESS};display:inline-block"></span>
            Check-ins: <strong>${chk?.value ?? 0}</strong>
          </div>
        `;
      },
    },
    legend: {
      top: 0,
      right: 0,
      textStyle: { color: '#94A3B8', fontSize: 12 },
      itemWidth: 12,
      itemHeight: 12,
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false,
      ...AXIS_STYLE,
      axisLabel: { ...AXIS_STYLE.axisLabel, interval: Math.floor(dates.length / 6) },
    },
    yAxis: [
      {
        type: 'value',
        name: 'Revenue',
        nameTextStyle: { color: '#64748B', fontSize: 11 },
        axisLabel: {
          color: '#64748B',
          fontSize: 11,
          formatter: v => {
            if (v >= 100000) return '₹' + (v / 100000).toFixed(0) + 'L';
            if (v >= 1000) return '₹' + (v / 1000).toFixed(0) + 'K';
            return '₹' + v;
          },
        },
        splitLine: AXIS_STYLE.splitLine,
        axisLine: { show: false },
        axisTick: { show: false },
      },
      {
        type: 'value',
        name: 'Check-ins',
        nameTextStyle: { color: '#64748B', fontSize: 11 },
        axisLabel: { color: '#64748B', fontSize: 11 },
        splitLine: { show: false },
        axisLine: { show: false },
        axisTick: { show: false },
      },
    ],
    series: [
      {
        name: 'Revenue',
        type: 'line',
        data: revenue,
        yAxisIndex: 0,
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        showSymbol: false,
        lineStyle: { color: COLOR_ACCENT, width: 2.5 },
        itemStyle: { color: COLOR_ACCENT, borderColor: COLOR_CARD, borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: COLOR_ACCENT + '45' },
              { offset: 1, color: COLOR_ACCENT + '00' },
            ],
          },
        },
        animationDuration: 1200,
        animationEasing: 'cubicOut',
      },
      {
        name: 'Check-ins',
        type: 'line',
        data: checkins,
        yAxisIndex: 1,
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        showSymbol: false,
        lineStyle: { color: COLOR_SUCCESS, width: 2, type: 'dashed' },
        itemStyle: { color: COLOR_SUCCESS },
        animationDuration: 1400,
        animationEasing: 'cubicOut',
      },
    ],
  };

  return (
    <div className="analytics-card analytics-card--wide">
      <h3 className="chart-title">Revenue &amp; Check-in Trend</h3>
      <ReactECharts
        option={option}
        style={{ height: 260, width: '100%' }}
        opts={{ renderer: 'canvas' }}
        notMerge={true}
      />
    </div>
  );
}
