import { apiClient } from './client';
import { API_ENDPOINTS } from '../../constants';
import type {
  AnalyticsInterpretation,
  AnalyticsRecommendation,
  StatisticalMetrics,
  DistributionAnalysis,
  TimeSeriesData,
  SpendingTrend,
  RiskAssessment,
  ProbabilityDistribution,
  CategoryBreakdown,
  ApiResponse,
} from '@types';

const unwrapData = <T>(payload: T | ApiResponse<T>): T => {
  if (payload && typeof payload === 'object' && 'data' in (payload as Record<string, unknown>)) {
    return (payload as ApiResponse<T>).data;
  }
  return payload as T;
};

const toNumber = (value: unknown, fallback = 0): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const mapDescriptiveStats = (raw: any): StatisticalMetrics => {
  if (!raw) {
    return {
      mean: 0,
      median: 0,
      mode: 0,
      variance: 0,
      standardDeviation: 0,
      min: 0,
      max: 0,
      q1: 0,
      q3: 0,
      iqr: 0,
      skewness: 0,
      kurtosis: 0,
    };
  }

  const q1 = toNumber(raw.q1 ?? raw.quartile_1 ?? raw.first_quartile);
  const q3 = toNumber(raw.q3 ?? raw.quartile_3 ?? raw.third_quartile);

  return {
    mean: toNumber(raw.mean ?? raw.mean_amount),
    median: toNumber(raw.median ?? raw.median_amount),
    mode: toNumber(raw.mode ?? raw.mode_amount),
    variance: toNumber(raw.variance),
    standardDeviation: toNumber(raw.standardDeviation ?? raw.standard_deviation ?? raw.std_amount),
    min: toNumber(raw.min ?? raw.min_amount),
    max: toNumber(raw.max ?? raw.max_amount),
    q1,
    q3,
    iqr: toNumber(raw.iqr, q3 - q1),
    skewness: toNumber(raw.skewness),
    kurtosis: toNumber(raw.kurtosis),
  };
};

const mapCategoryAnalysis = (rawItems: any[]): CategoryBreakdown[] => {
  const total = rawItems.reduce((sum, item) => sum + Math.abs(toNumber(item.total_expenses ?? item.amount ?? item.net)), 0);

  return rawItems.map((item) => {
    const amount = Math.abs(toNumber(item.total_expenses ?? item.amount ?? item.net));
    return {
      category: String(item.category ?? item.category_name ?? item.name ?? 'Other'),
      amount,
      percentage: total > 0 ? (amount / total) * 100 : toNumber(item.percentage),
      count: toNumber(item.count ?? item.transaction_count),
    };
  });
};

const mapSpendingTrends = (rawItems: any[]): SpendingTrend[] => {
  return rawItems.map((item, index) => {
    const amount = toNumber(item.amount ?? item.expenses ?? item.value);
    const period = item.period || (item.year && item.month ? `${item.year}-${String(item.month).padStart(2, '0')}` : `P${index + 1}`);
    return {
      period,
      amount,
      category: 'other',
      trend: {
        direction: 'stable',
        percentageChange: toNumber(item.percentage_change ?? item.monthly_growth_rate),
        absoluteChange: toNumber(item.absolute_change),
        period,
      },
    };
  });
};

const mapDistributionAnalysis = (raw: any): DistributionAnalysis => {
  const summary = raw?.summary ?? {};
  const boxplot = raw?.boxPlotData ?? raw?.boxplot ?? {};
  const histogram = Array.isArray(raw?.histogram) ? raw.histogram : [];

  return {
    metrics: mapDescriptiveStats(summary),
    histogram: histogram.map((bin: any) => ({
      range: typeof bin.range === 'string' ? bin.range : `${toNumber(bin.left)}-${toNumber(bin.right)}`,
      count: toNumber(bin.count),
      percentage: toNumber(bin.percentage),
    })),
    boxPlotData: {
      min: toNumber(boxplot.min ?? boxplot.min_value),
      q1: toNumber(boxplot.q1),
      median: toNumber(boxplot.median),
      q3: toNumber(boxplot.q3),
      max: toNumber(boxplot.max ?? boxplot.max_value),
      outliers: Array.isArray(boxplot.outliers) ? boxplot.outliers.map((v: unknown) => toNumber(v)) : [],
    },
    normalityTest: {
      isNormal: Boolean(summary.isNormal ?? summary.is_approximately_normal),
      pValue: toNumber(summary.pValue ?? summary.normality_p_value),
    },
  };
};

const mapTimeSeries = (raw: any, metric: 'income' | 'expense' | 'balance'): TimeSeriesData[] => {
  const points = Array.isArray(raw) ? raw : Array.isArray(raw?.points) ? raw.points : [];

  return points.map((point: any, index: number) => {
    const metricValue =
      metric === 'income'
        ? toNumber(point.income)
        : metric === 'expense'
          ? toNumber(point.expenses ?? point.expense)
          : toNumber(point.net ?? point.balance);

    const label = String(point.label ?? point.period ?? point.timestamp ?? `P${index + 1}`);

    return {
      timestamp: label,
      label,
      value: metricValue,
    };
  });
};

const mapRiskResponse = (raw: any): { probability: ProbabilityDistribution; risk: RiskAssessment } => {
  const overspending = toNumber(raw?.overspendingRisk ?? raw?.overspending_probability);
  const volatility = toNumber(raw?.incomeVolatility ?? raw?.volatility);
  const savingsRisk = toNumber(raw?.savingsCapacity ?? raw?.savings_risk_probability);

  return {
    probability: {
      type: 'normal',
      parameters: {},
      confidenceLevel: toNumber(raw?.confidence_interval?.confidence_level, 0.95),
    },
    risk: {
      overspendingRisk: overspending,
      incomeVolatility: volatility,
      savingsCapacity: savingsRisk,
      riskLevel: raw?.riskLevel ?? raw?.risk_level ?? (overspending > 0.2 ? 'high' : overspending > 0.1 ? 'medium' : 'low'),
      recommendations: Array.isArray(raw?.recommendations)
        ? raw.recommendations
        : ['Review anomaly and threshold probability outputs for actionable risk tuning.'],
    },
  };
};

const mapInterpretation = (raw: any): AnalyticsInterpretation => ({
  transactionType: String(raw?.transaction_type ?? 'expense'),
  items: Array.isArray(raw?.items)
    ? raw.items.map((item: any) => ({
        title: String(item?.title ?? 'Insight'),
        level: String(item?.level ?? 'info'),
        explanation: String(item?.explanation ?? ''),
      }))
    : [],
});

const mapRecommendations = (raw: any): AnalyticsRecommendation => ({
  datasetType: String(raw?.dataset_type ?? 'general'),
  recommendations: Array.isArray(raw?.recommendations)
    ? raw.recommendations.map((item: any) => ({
        area: String(item?.area ?? 'analysis'),
        recommendation: String(item?.recommendation ?? ''),
        rationale: String(item?.rationale ?? ''),
        priority: String(item?.priority ?? 'medium'),
      }))
    : [],
});

/**
 * Analytics Service - Comprehensive analytics and statistical data
 * Features:
 * - Descriptive statistics
 * - Distribution analysis
 * - Spending trends
 * - Risk assessment
 * - Time series analysis
 * - Probability distributions
 */
class AnalyticsService {
  /**
   * Get monthly summary statistics
   */
  async getMonthlySummary(
    startDate?: string,
    endDate?: string
  ): Promise<{ [key: string]: any }> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.ANALYTICS.MONTHLY_SUMMARY,
      { params: { startDate, endDate } }
    );
    return unwrapData(response.data);
  }

  /**
   * Get yearly summary statistics
   */
  async getYearlySummary(): Promise<{ [key: string]: any }> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.ANALYTICS.YEARLY_SUMMARY
    );
    return unwrapData(response.data);
  }

  /**
   * Get category-wise analysis
   */
  async getCategoryAnalysis(
    startDate?: string,
    endDate?: string
  ): Promise<CategoryBreakdown[]> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.ANALYTICS.CATEGORY_ANALYSIS,
      { params: { startDate, endDate } }
    );
    const raw = unwrapData<any>(response.data);
    return mapCategoryAnalysis(Array.isArray(raw) ? raw : []);
  }

  /**
   * Get spending trends over time
   */
  async getSpendingTrends(
    startDate?: string,
    endDate?: string,
    groupBy: 'day' | 'week' | 'month' | 'year' = 'month'
  ): Promise<SpendingTrend[]> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.ANALYTICS.SPENDING_TRENDS,
      { params: { startDate, endDate, groupBy } }
    );
    const raw = unwrapData<any>(response.data);
    return mapSpendingTrends(Array.isArray(raw) ? raw : []);
  }

  /**
   * Get descriptive statistics for expenses
   */
  async getDescriptiveStats(
    category?: string,
    startDate?: string,
    endDate?: string
  ): Promise<StatisticalMetrics> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.ANALYTICS.DESCRIPTIVE_STATS,
      { params: { category, startDate, endDate } }
    );
    const raw = unwrapData<any>(response.data);
    return mapDescriptiveStats(raw);
  }

  /**
   * Get detailed descriptive statistics with outliers and quartiles
   */
  async getDescriptiveStatsDetailed(
    category?: string,
    startDate?: string,
    endDate?: string
  ): Promise<StatisticalMetrics> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.ANALYTICS.DESCRIPTIVE_STATS_DETAILED,
      { params: { category, startDate, endDate } }
    );
    const raw = unwrapData<any>(response.data);
    return mapDescriptiveStats(raw);
  }

  /**
   * Get distribution analysis (histogram, normality test, etc.)
   */
  async getDistributionAnalysis(
    category?: string,
    startDate?: string,
    endDate?: string
  ): Promise<DistributionAnalysis> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.ANALYTICS.DISTRIBUTION_ANALYSIS,
      { params: { category, startDate, endDate } }
    );
    const raw = unwrapData<any>(response.data);
    return mapDistributionAnalysis(raw);
  }

  /**
   * Get probability and risk assessment
   */
  async getProbabilityAndRisk(
    startDate?: string,
    endDate?: string
  ): Promise<{ probability: ProbabilityDistribution; risk: RiskAssessment }> {
    const response = await apiClient.get<any>(API_ENDPOINTS.ANALYTICS.PROBABILITY_RISK, {
      params: { startDate, endDate },
    });
    const raw = unwrapData<any>(response.data);
    if (raw?.risk) {
      return raw as { probability: ProbabilityDistribution; risk: RiskAssessment };
    }
    return mapRiskResponse(raw);
  }

  /**
   * Get visualization data for specific chart type
   * @param chartType Type of chart (e.g., 'pie', 'bar', 'line', 'scatter')
   */
  async getVisualizationData(
    chartType: 'pie' | 'bar' | 'line' | 'scatter' | 'heatmap' | 'radar',
    startDate?: string,
    endDate?: string
  ): Promise<any> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.ANALYTICS.VISUALIZATIONS(chartType),
      { params: { startDate, endDate } }
    );
    return unwrapData(response.data);
  }

  /**
   * Get time series data for trend analysis
   */
  async getTimeSeries(
    metric: 'income' | 'expense' | 'balance',
    startDate?: string,
    endDate?: string,
    groupBy: 'day' | 'week' | 'month' = 'month'
  ): Promise<TimeSeriesData[]> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.ANALYTICS.TIME_SERIES,
      { params: { metric, startDate, endDate, groupBy } }
    );
    const raw = unwrapData<any>(response.data);
    return mapTimeSeries(raw, metric);
  }

  async getInterpretation(txType: 'income' | 'expense' = 'expense'): Promise<AnalyticsInterpretation> {
    const response = await apiClient.get<any>(API_ENDPOINTS.ANALYTICS.INTERPRETATION, {
      params: { tx_type: txType },
    });
    const raw = unwrapData<any>(response.data);
    return mapInterpretation(raw);
  }

  async getRecommendations(datasetType?: string): Promise<AnalyticsRecommendation> {
    const response = await apiClient.get<any>(API_ENDPOINTS.ANALYTICS.RECOMMENDATIONS, {
      params: { dataset_type: datasetType },
    });
    const raw = unwrapData<any>(response.data);
    return mapRecommendations(raw);
  }
}

export const analyticsService = new AnalyticsService();

export default analyticsService;
