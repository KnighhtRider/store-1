import { useEffect, useCallback } from 'react';
import useGymStore from '../store/gymStore';
import GymSelector from '../components/GymSelector';
import OccupancyCard from '../components/OccupancyCard';
import RevenueTicker from '../components/RevenueTicker';
import ActivityFeed from '../components/ActivityFeed';
import SummaryBar from '../components/SummaryBar';
import SimulatorPanel from '../components/SimulatorPanel';

export default function Dashboard() {
  const { gyms, selectedGymId, liveData, setLiveData, setLoading, loading } = useGymStore();

  const fetchLiveData = useCallback(async (gymId) => {
    if (!gymId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/gyms/${gymId}/live`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setLiveData(data);
    } catch (err) {
      console.error('Failed to fetch live data:', err.message);
    } finally {
      setLoading(false);
    }
  }, [setLiveData, setLoading]);

  useEffect(() => {
    fetchLiveData(selectedGymId);
  }, [selectedGymId, fetchLiveData]);

  const selectedGym = gyms.find((g) => g.id === selectedGymId);

  return (
    <div className="dashboard">
      <SummaryBar />
      <GymSelector />
      <div className="dashboard-grid">
        <div className="dashboard-left">
          {selectedGym ? (
            <>
              <OccupancyCard
                occupancy={liveData.occupancy}
                capacity={liveData.capacity || selectedGym.capacity}
                gymName={selectedGym.name.replace('WTF Gyms - ', '')}
              />
              <RevenueTicker revenue={liveData.revenue} />
            </>
          ) : loading ? (
            <div className="card skeleton-card">
              <div className="skeleton-line w60" />
              <div className="skeleton-line w40" />
            </div>
          ) : (
            <div className="card">
              <div className="chart-empty">No gym selected</div>
            </div>
          )}
          <SimulatorPanel />
        </div>
        <div className="dashboard-right">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
