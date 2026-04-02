import { useEffect, useState } from 'react';

function getColor(pct) {
  if (pct > 85) return '#FF4757';
  if (pct > 60) return '#FFD700';
  return '#00D084';
}

export default function OccupancyCard({ occupancy, capacity, gymName }) {
  const [displayOcc, setDisplayOcc] = useState(occupancy);
  const pct = capacity > 0 ? Math.round((occupancy / capacity) * 1000) / 10 : 0;
  const color = getColor(pct);

  useEffect(() => {
    const step = occupancy > displayOcc ? 1 : -1;
    const diff = Math.abs(occupancy - displayOcc);
    if (diff === 0) return;
    const timer = setInterval(() => {
      setDisplayOcc((prev) => {
        if (prev === occupancy) { clearInterval(timer); return prev; }
        return prev + step;
      });
    }, 30);
    return () => clearInterval(timer);
  }, [occupancy]);

  return (
    <div className="card occupancy-card">
      <div className="occupancy-header">
        <div className="live-indicator">
          <span className="pulse-dot" />
          <span className="live-text">LIVE</span>
        </div>
        <span className="gym-label">{gymName}</span>
      </div>
      <div className="occupancy-number" style={{ color }}>
        {displayOcc}
        <span className="occupancy-divider"> / </span>
        <span className="occupancy-capacity">{capacity}</span>
        <span className="occupancy-unit"> members</span>
      </div>
      <div className="occupancy-pct" style={{ color }}>{pct}%</div>
      <div className="progress-bar-track">
        <div
          className="progress-bar-fill"
          style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
