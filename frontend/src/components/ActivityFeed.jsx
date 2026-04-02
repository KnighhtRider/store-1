import { useEffect, useRef } from 'react';
import useGymStore from '../store/gymStore';

function timeAgo(ts) {
  const diff = (Date.now() - new Date(ts).getTime()) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

function getEventIcon(type) {
  switch (type) {
    case 'checkin': return { symbol: '→', color: '#00D084', label: 'IN' };
    case 'checkout': return { symbol: '←', color: '#64748B', label: 'OUT' };
    case 'payment': return { symbol: '₹', color: '#FFD700', label: 'PAY' };
    default: return { symbol: '•', color: '#64748B', label: '' };
  }
}

export default function ActivityFeed() {
  const { liveData } = useGymStore();
  const events = liveData.events || [];
  const feedRef = useRef(null);

  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = 0;
  }, [events.length]);

  return (
    <div className="card activity-feed">
      <div className="feed-header">
        <span className="feed-title">Activity Feed</span>
        <span className="feed-count">{events.length} events</span>
      </div>
      <div className="feed-list" ref={feedRef}>
        {events.length === 0 ? (
          <div className="feed-empty">
            <div className="feed-empty-spinner" />
            <span>Waiting for events...</span>
          </div>
        ) : (
          events.map((event, i) => {
            const icon = getEventIcon(event.type);
            return (
              <div
                key={event.id || i}
                className={`feed-item ${i === 0 ? 'feed-item-new' : ''}`}
              >
                <div className="feed-icon" style={{ backgroundColor: icon.color + '20', color: icon.color }}>
                  <span>{icon.symbol}</span>
                  <small>{icon.label}</small>
                </div>
                <div className="feed-details">
                  <div className="feed-member">{event.member_name || 'Member'}</div>
                  <div className="feed-meta">
                    <span className="feed-gym">{(event.gym_name || '').replace('WTF Gyms - ', '')}</span>
                    {event.type === 'payment' && (
                      <span className="feed-amount"> ₹{event.amount}</span>
                    )}
                  </div>
                </div>
                <div className="feed-time">{timeAgo(event.checked_in)}</div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
