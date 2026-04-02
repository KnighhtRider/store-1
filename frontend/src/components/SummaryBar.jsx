import useGymStore from '../store/gymStore';
import useAnomalyStore from '../store/anomalyStore';

function formatINR(num) {
  const n = Math.round(num);
  const str = n.toString();
  if (str.length <= 3) return '₹' + str;
  const last3 = str.slice(-3);
  const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return '₹' + rest + ',' + last3;
}

export default function SummaryBar() {
  const { allGymSummary, gyms } = useGymStore();
  const { anomalies } = useAnomalyStore();

  const activeAnomalies = anomalies.filter((a) => !a.resolved && !a.dismissed).length;
  const totalMembers = gyms.reduce((sum, g) => sum + Number(g.current_occupancy || 0), 0);

  return (
    <div className="summary-bar">
      <div className="summary-item">
        <span className="summary-label">Members In Gym</span>
        <span className="summary-value">{totalMembers.toLocaleString()}</span>
      </div>
      <div className="summary-divider" />
      <div className="summary-item">
        <span className="summary-label">Total Revenue Today</span>
        <span className="summary-value revenue">{formatINR(allGymSummary.totalRevenue)}</span>
      </div>
      <div className="summary-divider" />
      <div className="summary-item">
        <span className="summary-label">Active Anomalies</span>
        <span className={`summary-value ${activeAnomalies > 0 ? 'critical' : 'healthy'}`}>
          {activeAnomalies}
        </span>
      </div>
      <div className="summary-divider" />
      <div className="summary-item">
        <span className="summary-label">Active Gyms</span>
        <span className="summary-value">{gyms.length}</span>
      </div>
    </div>
  );
}
