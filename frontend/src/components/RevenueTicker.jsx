import { useEffect, useState } from 'react';

function formatINR(num) {
  const n = Math.round(num);
  const str = n.toString();
  if (str.length <= 3) return '₹' + str;
  const last3 = str.slice(-3);
  const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return '₹' + rest + ',' + last3;
}

export default function RevenueTicker({ revenue }) {
  const [display, setDisplay] = useState(revenue);

  useEffect(() => {
    const diff = revenue - display;
    if (Math.abs(diff) < 1) { setDisplay(revenue); return; }
    const steps = 20;
    const inc = diff / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      if (step >= steps) { setDisplay(revenue); clearInterval(timer); }
      else setDisplay((prev) => prev + inc);
    }, 20);
    return () => clearInterval(timer);
  }, [revenue]);

  return (
    <div className="card revenue-ticker">
      <div className="revenue-label">Revenue Today</div>
      <div className="revenue-amount">{formatINR(display)}</div>
      <div className="revenue-sub">
        <span className="revenue-icon">📈</span> Live updates via WebSocket
      </div>
    </div>
  );
}
