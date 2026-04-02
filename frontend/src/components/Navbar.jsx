import { NavLink } from 'react-router-dom';
import AnomalyBadge from './AnomalyBadge';

export default function Navbar({ connected }) {
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="nav-logo">⚡</span>
        <span className="nav-title">WTF LivePulse</span>
      </div>
      <div className="nav-links">
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Dashboard
        </NavLink>
        <NavLink to="/analytics" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Analytics
        </NavLink>
        <NavLink to="/anomalies" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Anomalies
          <AnomalyBadge />
        </NavLink>
      </div>
      <div className="nav-status">
        <span className={`ws-dot ${connected ? 'connected' : 'disconnected'}`} />
        <span className="ws-label">{connected ? 'Live' : 'Offline'}</span>
      </div>
    </nav>
  );
}
