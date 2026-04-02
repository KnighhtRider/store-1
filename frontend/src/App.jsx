import { useEffect, useCallback, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import useWebSocket from './hooks/useWebSocket';
import useGymStore from './store/gymStore';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Anomalies from './pages/Anomalies';

function Toast({ toast }) {
  if (!toast) return null;
  const cls = toast.type === 'warning' ? 'toast-warning' : toast.type === 'success' ? 'toast-success' : 'toast-info';
  return (
    <div className={`toast ${cls}`} key={toast.id}>
      {toast.message}
    </div>
  );
}

function ErrorBoundary({ children }) {
  const [error, setError] = useState(null);

  if (error) {
    return (
      <div className="error-screen">
        <h2>Something went wrong</h2>
        <pre>{error.message}</pre>
        <button className="btn btn-secondary" onClick={() => { setError(null); window.location.reload(); }}>
          Reload
        </button>
      </div>
    );
  }

  return children;
}

export default function App() {
  const { connected, toast } = useWebSocket();
  const [appReady, setAppReady] = useState(false);

  const fetchGyms = useCallback(async () => {
    try {
      const res = await fetch('/api/gyms');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      useGymStore.getState().setGyms(data);
      if (data.length > 0) {
        useGymStore.getState().selectGym(data[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch gyms:', err.message);
    } finally {
      setAppReady(true);
    }
  }, []);

  useEffect(() => {
    fetchGyms();
  }, [fetchGyms]);

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <div className="app-shell">
          <Navbar connected={connected} />
          <main className="main-content">
            {appReady ? (
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/anomalies" element={<Anomalies />} />
              </Routes>
            ) : (
              <div className="loading-screen">
                <div className="feed-empty-spinner" />
                <span>Loading WTF LivePulse...</span>
              </div>
            )}
          </main>
          <Toast toast={toast} />
        </div>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
