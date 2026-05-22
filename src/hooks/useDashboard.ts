import { useCallback } from 'react';
import { useFetch } from './useFetch';
import { dashboardService } from '@services/api/dashboard';
import type { DashboardSummary } from '@types';

/**
 * Hook for fetching dashboard summary
 * Provides key metrics, recent transactions, and financial health
 */
export const useDashboard = (startDate?: string, endDate?: string, forceRefresh: boolean = false) => {
  const fetchDashboardSummary = useCallback(() => {
    if (startDate || endDate) {
      return dashboardService.getDashboardSummary(startDate, endDate);
    }

    return dashboardService.getCachedDashboardSummary(forceRefresh);
  }, [startDate, endDate, forceRefresh]);

  const { data: summary, isLoading, error, refetch } = useFetch(
    fetchDashboardSummary,
    {
      onSuccess: (data) => {
        // Cache the data locally if needed
      },
    }
  );

  const refreshDashboard = useCallback(() => {
    dashboardService.clearCache();
    return refetch();
  }, [refetch]);

  return {
    summary,
    totalIncome: summary?.totalIncome || 0,
    totalExpenses: summary?.totalExpenses || 0,
    currentBalance: summary?.currentBalance || 0,
    monthlyTrend: summary?.monthlyTrend || [],
    spendingByCategory: summary?.spendingByCategory || [],
    recentTransactions: summary?.recentTransactions || [],
    financialHealth: summary?.financialHealth,
    isLoading,
    error,
    refetch: refreshDashboard,
  };
};
