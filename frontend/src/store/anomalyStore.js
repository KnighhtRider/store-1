import { create } from 'zustand';

const useAnomalyStore = create((set, get) => ({
  anomalies: [],
  unreadCount: 0,

  setAnomalies: (list) => set({ anomalies: list }),

  addAnomaly: (anomaly) => {
    const state = get();
    set({
      anomalies: [{ ...anomaly, isNew: true }, ...state.anomalies],
      unreadCount: state.unreadCount + 1,
    });
  },

  resolveAnomaly: (anomalyId) => {
    const state = get();
    set({
      anomalies: state.anomalies.map((a) =>
        a.anomaly_id === anomalyId || a.id === anomalyId
          ? { ...a, resolved: true, resolved_at: new Date().toISOString() }
          : a
      ),
    });
  },

  markAllRead: () => set({ unreadCount: 0 }),
}));

export default useAnomalyStore;
