import { useEffect, useCallback } from 'react';
import useAnomalyStore from '../store/anomalyStore';
import AnomalyTable from '../components/AnomalyTable';

export default function Anomalies() {
  const { anomalies } = useAnomalyStore();

  const fetchAnomalies = useCallback(async () => {
    try {
      const res = await fetch('/api/anomalies');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      useAnomalyStore.getState().setAnomalies(data);
      useAnomalyStore.getState().markAllRead();
    } catch (err) {
      console.error('Failed to fetch anomalies:', err.message);
    }
  }, []);

  useEffect(() => {
    fetchAnomalies();
  }, [fetchAnomalies]);

  const activeCount = anomalies.filter((a) => !a.resolved && !a.dismissed).length;

  return (
    <div className="anomalies-page">
      <div className="page-header">
        <h2 className="page-title">
          Anomaly Log
          <span className={`anomaly-count-badge ${activeCount > 0 ? 'active' : ''}`}>
            {activeCount} Active
          </span>
        </h2>
      </div>
      <AnomalyTable />
    </div>
  );
}
