import useAnomalyStore from '../store/anomalyStore';

export default function AnomalyBadge() {
  const { unreadCount } = useAnomalyStore();

  if (unreadCount <= 0) return null;

  return (
    <span className="anomaly-badge-wrap">
      <span className="anomaly-badge-num">{unreadCount > 99 ? '99+' : unreadCount}</span>
    </span>
  );
}
