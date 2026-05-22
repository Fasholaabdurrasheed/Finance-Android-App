import { create } from 'zustand';
import type { StatisticalMetrics, DistributionAnalysis } from '@types';

interface AnalyticsState {
  statistics: StatisticalMetrics | null;
  distribution: DistributionAnalysis | null;
  trends: any[] | null;
  selectedMetric: string;
  selectedTimeRange: string;
  isLoading: boolean;
  error: string | null;

  // Actions
  setStatistics: (statistics: StatisticalMetrics) => void;
  setDistribution: (distribution: DistributionAnalysis) => void;
  setTrends: (trends: any[]) => void;
  setSelectedMetric: (metric: string) => void;
  setSelectedTimeRange: (range: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  statistics: null,
  distribution: null,
  trends: null,
  selectedMetric: 'expense',
  selectedTimeRange: 'month',
  isLoading: false,
  error: null,

  setStatistics: (statistics) => set({ statistics, error: null }),
  setDistribution: (distribution) => set({ distribution, error: null }),
  setTrends: (trends) => set({ trends, error: null }),
  setSelectedMetric: (selectedMetric) => set({ selectedMetric }),
  setSelectedTimeRange: (selectedTimeRange) => set({ selectedTimeRange }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
  reset: () =>
    set({
      statistics: null,
      distribution: null,
      trends: null,
      selectedMetric: 'expense',
      selectedTimeRange: 'month',
      isLoading: false,
      error: null,
    }),
}));
