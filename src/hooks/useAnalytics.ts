import { useCallback } from 'react';
import { useFetch } from './useFetch';
import { analyticsService } from '@services/api/analytics';
import type {
  StatisticalMetrics,
  DistributionAnalysis,
  SpendingTrend,
  RiskAssessment,
  TimeSeriesData,
  CategoryBreakdown,
} from '@types';

/**
 * Hook for fetching comprehensive analytics data
 */
export const useAnalytics = (startDate?: string, endDate?: string) => {
  const fetchDescriptiveStats = useCallback(
    () => analyticsService.getDescriptiveStats(undefined, startDate, endDate),
    [startDate, endDate]
  );
  const fetchSpendingTrends = useCallback(
    () => analyticsService.getSpendingTrends(startDate, endDate, 'month'),
    [startDate, endDate]
  );
  const fetchCategoryAnalysis = useCallback(
    () => analyticsService.getCategoryAnalysis(startDate, endDate),
    [startDate, endDate]
  );
  const fetchInterpretation = useCallback(
    () => analyticsService.getInterpretation('expense'),
    []
  );
  const fetchRecommendations = useCallback(
    () => analyticsService.getRecommendations('finance_transactions'),
    []
  );

  const { data: descriptiveStats, isLoading: statsLoading, error: statsError } = useFetch(
    fetchDescriptiveStats
  );

  const { data: spendingTrends, isLoading: trendsLoading, error: trendsError } = useFetch(
    fetchSpendingTrends
  );

  const { data: categoryAnalysis, isLoading: categoryLoading, error: categoryError } = useFetch(
    fetchCategoryAnalysis
  );
  const { data: interpretation, isLoading: interpretationLoading, error: interpretationError } = useFetch(
    fetchInterpretation
  );
  const { data: recommendations, isLoading: recommendationsLoading, error: recommendationsError } = useFetch(
    fetchRecommendations
  );

  return {
    descriptiveStats,
    spendingTrends,
    categoryAnalysis,
    interpretation,
    recommendations,
    isLoading: statsLoading || trendsLoading || categoryLoading || interpretationLoading || recommendationsLoading,
    error: statsError || trendsError || categoryError || interpretationError || recommendationsError,
  };
};

/**
 * Hook for fetching distribution analysis
 */
export const useDistributionAnalysis = (
  category?: string,
  startDate?: string,
  endDate?: string
) => {
  const fetchDistributionAnalysis = useCallback(
    () => analyticsService.getDistributionAnalysis(category, startDate, endDate),
    [category, startDate, endDate]
  );

  const { data, isLoading, error, refetch } = useFetch(fetchDistributionAnalysis);

  return { distribution: data, isLoading, error, refetch };
};

/**
 * Hook for fetching risk assessment
 */
export const useRiskAssessment = (startDate?: string, endDate?: string) => {
  const fetchRiskAssessment = useCallback(async () => {
    const result = await analyticsService.getProbabilityAndRisk(startDate, endDate);
    return result.risk;
  }, [startDate, endDate]);

  const { data, isLoading, error, refetch } = useFetch(fetchRiskAssessment);

  return { risk: data, isLoading, error, refetch };
};

/**
 * Hook for fetching visualization data
 */
export const useVisualizationData = (
  chartType: 'pie' | 'bar' | 'line' | 'scatter' | 'heatmap' | 'radar',
  startDate?: string,
  endDate?: string
) => {
  const fetchVisualizationData = useCallback(
    () => analyticsService.getVisualizationData(chartType, startDate, endDate),
    [chartType, startDate, endDate]
  );

  const { data, isLoading, error, refetch } = useFetch(fetchVisualizationData);

  return { data, isLoading, error, refetch };
};

/**
 * Hook for fetching time series data
 */
export const useTimeSeries = (
  metric: 'income' | 'expense' | 'balance',
  startDate?: string,
  endDate?: string
) => {
  const fetchTimeSeries = useCallback(
    () => analyticsService.getTimeSeries(metric, startDate, endDate, 'month'),
    [metric, startDate, endDate]
  );

  const { data, isLoading, error, refetch } = useFetch(fetchTimeSeries);

  return { timeSeries: data, isLoading, error, refetch };
};

/**
 * Hook for fetching monthly summary
 */
export const useMonthlySummary = (startDate?: string, endDate?: string) => {
  const fetchMonthlySummary = useCallback(
    () => analyticsService.getMonthlySummary(startDate, endDate),
    [startDate, endDate]
  );

  const { data, isLoading, error, refetch } = useFetch(fetchMonthlySummary);

  return { summary: data, isLoading, error, refetch };
};
