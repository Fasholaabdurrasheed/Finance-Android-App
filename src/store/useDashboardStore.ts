import { create } from 'zustand';
import type  { DashboardSummary } from '@types';

interface DashboardState {
  summary: DashboardSummary | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: number | null;

  // Actions
  setSummary: (summary: DashboardSummary) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

const defaultSummary: DashboardSummary = {
  totalIncome: 0,
  totalExpenses: 0,
  currentBalance: 0,
  monthlyTrend: [],
  spendingByCategory: [],
  recentTransactions: [],
  financialHealth: {
    score: 0,
    rating: 'fair',
    insights: [],
  },
};

export const useDashboardStore = create<DashboardState>((set) => ({
  summary: defaultSummary,
  isLoading: false,
  error: null,
  lastUpdated: null,

  setSummary: (summary) => set({ summary, lastUpdated: Date.now(), error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
  reset: () => set({ summary: defaultSummary, isLoading: false, error: null, lastUpdated: null }),
}));
