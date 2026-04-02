import { useState } from 'react';
import useAnomalyStore from '../store/anomalyStore';

function timeAgo(ts) {
  const diff = (Date.now() - new Date(ts).getTime()) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function getTypeLabel(type) {
  return (type || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AnomalyTable() {
  const { anomalies } = useAnomalyStore();
  const [confirmDismiss, setConfirmDismiss] = useState(null);
  const [dismissing, setDismissing] = useState(null);

  const handleDismiss = async (id) => {
    setDismissing(id);
    try {
      const res = await fetch(`/api/anomalies/${id}/dismiss`, { method: 'PATCH' });
      if (res.ok) {
        useAnomalyStore.getState().resolveAnomaly(id);
      }
    } catch (err) {
      console.error('Dismiss failed:', err);
    } finally {
      setDismissing(null);
      setConfirmDismiss(null);
    }
  };

  const visible = anomalies.filter((a) => {
    if (a.resolved) {
      const resolvedAt = new Date(a.resolved_at || a.ts || Date.now()).getTime();
      return Date.now() - resolvedAt < 86400000;
    }
    return true;
  });

  return (
    <div className="card anomaly-table-card">
      {confirmDismiss && (
        <div className="confirm-overlay">
          <div className="confirm-dialog">
            <p>Dismiss this anomaly?</p>
            <div className="confirm-actions">
              <button className="btn btn-danger" onClick={() => handleDismiss(confirmDismiss)}>Confirm</button>
              <button className="btn btn-secondary" onClick={() => setConfirmDismiss(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      <div className="table-wrapper">
        <table className="anomaly-table">
          <thead>
            <tr>
              <th>Gym</th>
              <th>Type</th>
              <th>Severity</th>
              <th>Detected</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="table-empty">No anomalies detected</td>
              </tr>
            ) : (
              visible.map((a, i) => {
                const isResolved = a.resolved;
                const isDismissed = a.dismissed;
                const status = isResolved ? 'resolved' : isDismissed ? 'dismissed' : 'active';
                return (
                  <tr key={a.id || a.anomaly_id || i} className={a.isNew ? 'row-flash' : ''}>
                    <td className="gym-name-cell">{(a.gym_name || '').replace('WTF Gyms - ', '')}</td>
                    <td>{getTypeLabel(a.type)}</td>
                    <td>
                      <span className={`severity-badge ${a.severity}`}>
                        {a.severity === 'critical' && <span className="severity-pulse" />}
                        {a.severity}
                      </span>
                    </td>
                    <td className="text-muted">{timeAgo(a.detected_at || a.ts)}</td>
                    <td>
                      <span className={`status-badge ${status}`}>
                        {status === 'resolved' && '✓ '}
                        {status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      {!isResolved && !isDismissed && a.severity === 'warning' && (
                        <button
                          className="btn btn-sm btn-dismiss"
                          onClick={() => setConfirmDismiss(a.id || a.anomaly_id)}
                          disabled={dismissing === (a.id || a.anomaly_id)}
                        >
                          Dismiss
                        </button>
                      )}
                      {!isResolved && !isDismissed && a.severity === 'critical' && (
                        <span className="text-muted">Cannot dismiss</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
