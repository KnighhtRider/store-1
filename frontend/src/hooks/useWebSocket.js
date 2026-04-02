import { useEffect, useRef, useState, useCallback } from 'react';
import useGymStore from '../store/gymStore';
import useAnomalyStore from '../store/anomalyStore';

const WS_URL = import.meta.env.VITE_WS_URL
  || `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`;

export default function useWebSocket() {
  const wsRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const maxReconnects = 10;
  const reconnectTimer = useRef(null);

  const [connected, setConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);
  const [toast, setToast] = useState(null);

  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = 'info') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, type, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      reconnectAttempts.current = 0;
    };

    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (!data.type) return;
        setLastEvent(data);

        switch (data.type) {
          case 'CHECKIN_EVENT':
            useGymStore.getState().handleCheckinEvent(data);
            break;
          case 'CHECKOUT_EVENT':
            useGymStore.getState().handleCheckoutEvent(data);
            break;
          case 'PAYMENT_EVENT':
            useGymStore.getState().handlePaymentEvent(data);
            break;
          case 'ANOMALY_DETECTED':
            useAnomalyStore.getState().addAnomaly(data);
            showToast(`⚠ ${data.gym_name}: ${data.type.replace(/_/g, ' ')}`, 'warning');
            break;
          case 'ANOMALY_RESOLVED':
            useAnomalyStore.getState().resolveAnomaly(data.anomaly_id);
            showToast(`✓ Anomaly resolved at ${data.gym_name}`, 'success');
            break;
          default:
            break;
        }
      } catch (err) {
        console.error('WS parse error:', err);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      if (reconnectAttempts.current < maxReconnects) {
        const delay = Math.min(1000 * 2 ** reconnectAttempts.current, 30000);
        reconnectAttempts.current++;
        reconnectTimer.current = setTimeout(connect, delay);
      }
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [showToast]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect]);

  return { connected, lastEvent, toast };
}
