import { create } from 'zustand';

const useGymStore = create((set, get) => ({
  gyms: [],
  selectedGymId: null,
  liveData: {
    occupancy: 0,
    capacity: 0,
    revenue: 0,
    events: [],
    anomalies: [],
  },
  allGymSummary: {
    totalOccupancy: 0,
    totalRevenue: 0,
    activeAnomalies: 0,
  },
  loading: false,

  setGyms: (gyms) => {
    const totalOccupancy = gyms.reduce((sum, g) => sum + Number(g.current_occupancy || 0), 0);
    const totalRevenue = gyms.reduce((sum, g) => sum + parseFloat(g.today_revenue || 0), 0);
    set({
      gyms,
      allGymSummary: {
        ...get().allGymSummary,
        totalOccupancy,
        totalRevenue,
      },
    });
  },

  selectGym: (gymId) => {
    set({ selectedGymId: gymId });
  },

  setLiveData: (data) => {
    set({
      liveData: {
        occupancy: Number(data.current_occupancy || 0),
        capacity: data.capacity || 0,
        revenue: parseFloat(data.today_revenue || 0),
        events: (data.recent_events || []).map((e) => ({
          ...e,
          gym_id: data.id,
          gym_name: data.name,
        })),
        anomalies: data.active_anomalies || [],
      },
    });
  },

  setLoading: (loading) => set({ loading }),

  handleCheckinEvent: (event) => {
    const state = get();
    const gyms = state.gyms.map((g) =>
      g.id === event.gym_id
        ? { ...g, current_occupancy: Number(event.current_occupancy || 0) }
        : g
    );
    const totalOccupancy = gyms.reduce((sum, g) => sum + Number(g.current_occupancy || 0), 0);
    const newEvent = {
      id: Date.now(),
      type: 'checkin',
      member_name: event.member_name,
      gym_name: event.gym_name,
      gym_id: event.gym_id,
      checked_in: new Date().toISOString(),
      checked_out: null,
    };
    const events = [newEvent, ...state.liveData.events].slice(0, 20);
    set({
      gyms,
      allGymSummary: { ...state.allGymSummary, totalOccupancy },
      liveData: {
        ...state.liveData,
        occupancy: state.selectedGymId === event.gym_id ? Number(event.current_occupancy || 0) : state.liveData.occupancy,
        events,
      },
    });
  },

  handleCheckoutEvent: (event) => {
    const state = get();
    const gyms = state.gyms.map((g) =>
      g.id === event.gym_id
        ? { ...g, current_occupancy: Number(event.current_occupancy || 0) }
        : g
    );
    const totalOccupancy = gyms.reduce((sum, g) => sum + Number(g.current_occupancy || 0), 0);
    const newEvent = {
      id: Date.now(),
      type: 'checkout',
      member_name: event.member_name,
      gym_name: event.gym_name,
      gym_id: event.gym_id,
      checked_in: new Date().toISOString(),
      checked_out: new Date().toISOString(),
    };
    const events = [newEvent, ...state.liveData.events].slice(0, 20);
    set({
      gyms,
      allGymSummary: { ...state.allGymSummary, totalOccupancy },
      liveData: {
        ...state.liveData,
        occupancy: state.selectedGymId === event.gym_id ? Number(event.current_occupancy || 0) : state.liveData.occupancy,
        events,
      },
    });
  },

  handlePaymentEvent: (event) => {
    const state = get();
    const gyms = state.gyms.map((g) =>
      g.id === event.gym_id
        ? { ...g, today_revenue: parseFloat(g.today_revenue || 0) + event.amount }
        : g
    );
    const totalRevenue = gyms.reduce((sum, g) => sum + parseFloat(g.today_revenue || 0), 0);
    const newEvent = {
      id: Date.now(),
      type: 'payment',
      member_name: event.member_name,
      gym_name: event.gym_name,
      gym_id: event.gym_id,
      amount: event.amount,
      plan_type: event.plan_type,
      checked_in: new Date().toISOString(),
      checked_out: null,
    };
    const events = [newEvent, ...state.liveData.events].slice(0, 20);
    set({
      gyms,
      allGymSummary: { ...state.allGymSummary, totalRevenue },
      liveData: {
        ...state.liveData,
        revenue: state.selectedGymId === event.gym_id ? state.liveData.revenue + event.amount : state.liveData.revenue,
        events,
      },
    });
  },
}));

export default useGymStore;
