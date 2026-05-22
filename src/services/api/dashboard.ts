import { apiClient } from './client';
import { API_ENDPOINTS } from '../../constants';
import type { CategoryBreakdown, DashboardSummary, FinancialHealth, MonthlyTrendData, Transaction } from '@types';

type RawDashboardMonthlySummary = {
  month: number;
  year: number;
  income: string | number;
  expenses: string | number;
};

type RawDashboardCategorySummary = {
  category_id: number;
  category_name: string;
  total: string | number;
};

type RawDashboardResponse = {
  total_income: string | number;
  total_expenses: string | number;
  current_balance: string | number;
  monthly_summaries?: RawDashboardMonthlySummary[];
  category_summaries?: RawDashboardCategorySummary[];
  recent_transactions?: Transaction[];
};

const parseAmount = (value: string | number | null | undefined): number => Number(value ?? 0);

const formatMonthLabel = (month: number, year: number): string => {
  const date = new Date(year, month - 1, 1);
  return date.toLocaleString('en-US', { month: 'short', year: 'numeric' });
};

const getFinancialRating = (savingsRate: number, expenseRatio: number): FinancialHealth['rating'] => {
  if (savingsRate >= 30 && expenseRatio <= 70) {
    return 'excellent';
  }

  if (savingsRate >= 20) {
    return 'good';
  }

  if (savingsRate >= 10) {
    return 'fair';
  }

  return 'poor';
};

const mapDashboardResponse = (data: RawDashboardResponse): DashboardSummary => {
  const totalIncome = parseAmount(data.total_income);
  const totalExpenses = parseAmount(data.total_expenses);
  const currentBalance = parseAmount(data.current_balance);

  const sortedMonthlySummaries = [...(data.monthly_summaries ?? [])].sort(
    (left, right) => (left.year - right.year) || (left.month - right.month)
  );

  let runningBalance = 0;
  const monthlyTrend: MonthlyTrendData[] = sortedMonthlySummaries.map((item) => {
    const income = parseAmount(item.income);
    const expenses = parseAmount(item.expenses);
    runningBalance += income - expenses;

    return {
      month: formatMonthLabel(item.month, item.year),
      income,
      expenses,
      balance: runningBalance,
    };
  });

  const spendingByCategory: CategoryBreakdown[] = (data.category_summaries ?? []).map((item) => {
    const amount = parseAmount(item.total);

    return {
      category: item.category_name,
      amount,
      percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      count: 0,
    };
  });

  const savingsRate = totalIncome > 0 ? (currentBalance / totalIncome) * 100 : 0;
  const expenseRatio = totalIncome > 0 ? (totalExpenses / totalIncome) * 100 : 0;
  const incomeToExpenseRatio = totalExpenses > 0 ? totalIncome / totalExpenses : 0;
  const averageExpense = sortedMonthlySummaries.length > 0 ? totalExpenses / sortedMonthlySummaries.length : totalExpenses;
  const averageIncome = sortedMonthlySummaries.length > 0 ? totalIncome / sortedMonthlySummaries.length : totalIncome;

  const financialHealth: FinancialHealth = {
    rating: getFinancialRating(savingsRate, expenseRatio),
    savingsRate,
    expenseRatio,
    incomeToExpenseRatio,
    averageExpense,
    averageIncome,
    score: Math.max(0, Math.min(100, Math.round(savingsRate + Math.max(0, 100 - expenseRatio)))),
    insights: [],
  };

  return {
    totalIncome,
    totalExpenses,
    currentBalance,
    monthlyTrend,
    spendingByCategory,
    recentTransactions: data.recent_transactions ?? [],
    financialHealth,
  };
};

/**
 * Dashboard Service - Fetch dashboard summary and metrics
 * Features:
 * - Get dashboard summary with all key metrics
 * - Recent transactions
 * - Category breakdown
 * - Financial health indicators
 */
class DashboardService {
  /**
   * Get complete dashboard summary
   * @param startDate Optional start date for calculations
   * @param endDate Optional end date for calculations
   */
  async getDashboardSummary(
    startDate?: string,
    endDate?: string
  ): Promise<DashboardSummary> {
    const response = await apiClient.get<RawDashboardResponse>(
      API_ENDPOINTS.DASHBOARD.SUMMARY,
      {
        params: { startDate, endDate },
      }
    );
    return mapDashboardResponse(response.data);
  }

  /**
   * Cached dashboard summary (refreshes every 5 minutes)
   */
  private cachedSummary: DashboardSummary | null = null;
  private lastFetchTime: number = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  async getCachedDashboardSummary(
    forceRefresh: boolean = false
  ): Promise<DashboardSummary> {
    const now = Date.now();

    if (forceRefresh || !this.cachedSummary || now - this.lastFetchTime > this.CACHE_DURATION) {
      this.cachedSummary = await this.getDashboardSummary();
      this.lastFetchTime = now;
    }

    return this.cachedSummary;
  }

  /**
   * Clear dashboard cache
   */
  clearCache(): void {
    this.cachedSummary = null;
    this.lastFetchTime = 0;
  }
}

export const dashboardService = new DashboardService();

export default dashboardService;
