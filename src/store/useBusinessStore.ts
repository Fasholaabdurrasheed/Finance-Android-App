import { create } from 'zustand';
import type { BusinessMetrics, Anomaly } from '@types';

interface BusinessState {
  metrics: BusinessMetrics | null;
  anomalies: Anomaly[];
  selectedTimeRange: string;
  isLoading: boolean;
  error: string | null;

  // Actions
  setMetrics: (metrics: BusinessMetrics) => void;
  setAnomalies: (anomalies: Anomaly[]) => void;
  removeAnomaly: (id: string) => void;
  setSelectedTimeRange: (range: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useBusinessStore = create<BusinessState>((set) => ({
  metrics: null,
  anomalies: [],
  selectedTimeRange: 'month',
  isLoading: false,
  error: null,

  setMetrics: (metrics) => set({ metrics, error: null }),
  setAnomalies: (anomalies) => set({ anomalies, error: null }),
  removeAnomaly: (id) =>
    set((state) => ({
      anomalies: state.anomalies.filter((a) => a.id !== id),
    })),
  setSelectedTimeRange: (selectedTimeRange) => set({ selectedTimeRange }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
  reset: () =>
    set({
      metrics: null,
      anomalies: [],
      selectedTimeRange: 'month',
      isLoading: false,
      error: null,
    }),
}));
