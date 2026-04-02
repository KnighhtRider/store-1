const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];

function getHeatColor(count, max) {
  if (max === 0 || count === 0) return 'rgba(255,255,255,0.03)';
  const intensity = Math.pow(count / max, 0.6);
  if (intensity < 0.25) return 'rgba(0, 194, 255, 0.12)';
  if (intensity < 0.5) return 'rgba(0, 194, 255, 0.3)';
  if (intensity < 0.75) return 'rgba(0, 194, 255, 0.55)';
  return '#00C2FF';
}

function getTextColor(count, max) {
  if (max === 0 || count === 0) return 'transparent';
  const intensity = count / max;
  return intensity > 0.6 ? '#fff' : 'rgba(255,255,255,0.6)';
}

export default function HeatmapChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="card heatmap-card">
        <h3 className="chart-title">Peak Hours</h3>
        <div className="chart-empty">No check-in data available</div>
      </div>
    );
  }

  const max = Math.max(...data.map((d) => parseInt(d.checkin_count)), 1);
  const grid = {};

  data.forEach((d) => {
    const key = `${d.day_of_week}-${d.hour_of_day}`;
    grid[key] = parseInt(d.checkin_count);
  });

  const cells = [];
  HOURS.forEach((h) => {
    cells.push(
      <div key={`h-${h}`} className="heatmap-hour-label">
        {String(h).padStart(2, '0')}:00
      </div>
    );
    DAYS.forEach((_, di) => {
      const count = grid[`${di}-${h}`] || 0;
      cells.push(
        <div
          key={`${di}-${h}`}
          className="heatmap-cell"
          style={{
            backgroundColor: getHeatColor(count, max),
            color: getTextColor(count, max),
          }}
          title={`${DAYS[di]} ${h}:00 — ${count} check-ins`}
        >
          {count > 0 && count}
        </div>
      );
    });
  });

  return (
    <div className="card heatmap-card">
      <h3 className="chart-title">Peak Hours</h3>
      <div className="heatmap-wrapper">
        <div className="heatmap-grid" style={{ gridTemplateColumns: `52px repeat(${DAYS.length}, 1fr)` }}>
          <div className="heatmap-corner" />
          {DAYS.map((d) => (
            <div key={d} className="heatmap-day-label">{d}</div>
          ))}
          {cells}
        </div>
        <div className="heatmap-legend">
          <span className="heatmap-legend-label">Low</span>
          <div className="heatmap-legend-gradient" />
          <span className="heatmap-legend-label">High</span>
        </div>
      </div>
    </div>
  );
}
