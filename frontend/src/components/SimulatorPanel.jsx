import { useState } from 'react';

export default function SimulatorPanel() {
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [statusText, setStatusText] = useState('Paused');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleStart = async () => {
    try {
      await fetch('/api/simulator/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ speed }),
      });
      setRunning(true);
      setStatusText(`Running at ${speed}x speed`);
    } catch (err) {
      console.error('Start failed:', err.message);
    }
  };

  const handleStop = async () => {
    try {
      await fetch('/api/simulator/stop', { method: 'POST' });
      setRunning(false);
      setStatusText('Paused');
    } catch (err) {
      console.error('Stop failed:', err.message);
    }
  };

  const handleReset = async () => {
    try {
      await fetch('/api/simulator/reset', { method: 'POST' });
      setRunning(false);
      setStatusText('Reset — Paused');
      setShowResetConfirm(false);
    } catch (err) {
      console.error('Reset failed:', err.message);
    }
  };

  const handleSpeedChange = async (newSpeed) => {
    setSpeed(newSpeed);
    if (running) {
      try {
        await fetch('/api/simulator/stop', { method: 'POST' });
        await fetch('/api/simulator/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ speed: newSpeed }),
        });
        setStatusText(`Running at ${newSpeed}x speed`);
      } catch (err) {
        console.error('Speed change failed:', err.message);
      }
    }
  };

  return (
    <div className="card simulator-panel">
      {showResetConfirm && (
        <div className="confirm-overlay">
          <div className="confirm-dialog">
            <p>Reset to baseline? This will close all open check-ins.</p>
            <div className="confirm-actions">
              <button className="btn btn-danger" onClick={handleReset}>Reset</button>
              <button className="btn btn-secondary" onClick={() => setShowResetConfirm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <h3 className="chart-title">Simulator Controls</h3>

      <div className="sim-status">
        <span className={`sim-dot ${running ? 'running' : 'paused'}`} />
        <span className="sim-status-text">{statusText}</span>
      </div>

      <div className="sim-controls">
        <button
          className={`btn sim-toggle ${running ? 'btn-pause' : 'btn-start'}`}
          onClick={running ? handleStop : handleStart}
        >
          {running ? '⏸ PAUSE' : '▶ START'}
        </button>

        <div className="speed-selector">
          <span className="speed-label">Speed:</span>
          {[1, 5, 10].map((s) => (
            <button
              key={s}
              className={`speed-pill ${speed === s ? 'active' : ''}`}
              onClick={() => handleSpeedChange(s)}
            >
              {s}x
            </button>
          ))}
        </div>

        <button
          className="btn btn-reset"
          onClick={() => setShowResetConfirm(true)}
        >
          ↺ RESET TO BASELINE
        </button>
      </div>

      <div className="sim-info">
        <p>Start the simulator to generate live check-in, check-out, and payment events across all 10 gyms.</p>
        <p className="text-muted">Events respect time-of-day patterns — higher frequency during 7–9 AM and 5–8 PM.</p>
      </div>
    </div>
  );
}
