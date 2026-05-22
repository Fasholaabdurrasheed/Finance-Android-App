// ============================================
// COMMON API TYPES
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  code?: string;
  timestamp?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

// ============================================
// AUTH DOMAIN TYPES
// ============================================

export interface User {
  id: string | number;
  email: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  avatar?: string;
  is_active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends AuthCredentials {
  firstName: string;
  lastName: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string | null;
  expiresIn: number;
}

/**
 * FastAPI backend login response format
 * Maps to AuthResponse for frontend consumption
 */
export interface FastAPILoginResponse {
  access_token: string;
  expires_in: number;
  refresh_token: string | null;
  token_type: string;
  user: User;
}

// ============================================
// TRANSACTION DOMAIN TYPES
// ============================================

export type TransactionType = 'income' | 'expense';
export type TransactionCategory =
  | 'salary'
  | 'freelance'
  | 'investment'
  | 'food'
  | 'transport'
  | 'entertainment'
  | 'utilities'
  | 'shopping'
  | 'healthcare'
  | 'education'
  | 'other';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  category: string;
  categoryId?: string;
  amount: number;
  description: string;
  date: string;
  notes?: string;
  isRecurring?: boolean;
  statisticalTag?: 'normal' | 'outlier' | 'seasonal' | 'recurring';
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionDTO {
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  description: string;
  date: string;
}

export interface UpdateTransactionDTO extends Partial<CreateTransactionDTO> {
  id: string;
}

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  category?: TransactionCategory;
  type?: TransactionType;
  minAmount?: number;
  maxAmount?: number;
  page?: number;
  pageSize?: number;
}

// ============================================
// DASHBOARD DOMAIN TYPES
// ============================================

export interface MonthlyTrendData {
  month: string;
  income: number;
  expenses: number;
  balance: number;
}

export interface CategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface FinancialHealth {
  rating: 'excellent' | 'good' | 'fair' | 'poor';
  score?: number;
  insights?: string[];
  savingsRate?: number;
  expenseRatio?: number;
  incomeToExpenseRatio?: number;
  averageExpense?: number;
  averageIncome?: number;
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpenses: number;
  currentBalance: number;
  monthlyTrend: MonthlyTrendData[];
  spendingByCategory: CategoryBreakdown[];
  recentTransactions: Transaction[];
  financialHealth: FinancialHealth;
}

// ============================================
// ANALYTICS DOMAIN TYPES
// ============================================

// Analytics Domain Types
export interface StatisticalMetrics {
  mean: number;
  median: number;
  mode: number;
  variance: number;
  standardDeviation: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
  iqr: number;
  skewness: number;
  kurtosis: number;
}

export interface DistributionAnalysis {
  metrics: StatisticalMetrics;
  histogram: HistogramBin[];
  boxPlotData: BoxPlotData;
  normalityTest: {
    isNormal: boolean;
    pValue: number;
  };
}

export interface HistogramBin {
  range: string;
  count: number;
  percentage: number;
}

export interface BoxPlotData {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  outliers: number[];
}

export interface AnalyticsMetric {
  label: string;
  value: number;
  trend: 'up' | 'down' | 'stable';
  percentage: number;
}

// Business Monitoring Types
export interface BusinessMetrics {
  totalSales: number;
  revenue: number;
  growth: {
    daily: number;
    monthly: number;
    yearly: number;
  };
  cashflow: {
    inflow: number;
    outflow: number;
    net: number;
  };
  anomalies: Anomaly[];
}

export interface Anomaly {
  id: string;
  type: 'spending' | 'income' | 'trend';
  severity: 'low' | 'medium' | 'high';
  message: string;
  timestamp: string;
  value: number;
  expectedRange: [number, number];
}

// Notification Types
export type NotificationType =
  | 'reminder'
  | 'alert'
  | 'anomaly'
  | 'summary'
  | 'achievement';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

// Chart Data Types
export interface ChartDataPoint {
  x: string | number;
  y: number;
  label?: string;
}

export interface LineChartData {
  data: ChartDataPoint[];
  label: string;
  color?: string;
}

export interface BarChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color?: string;
  }[];
}

export interface PieChartData {
  labels: string[];
  datasets: {
    data: number[];
    colors: string[];
  }[];
}

export interface ScatterChartData {
  points: { x: number; y: number; label?: string }[];
  trendLine?: {
    slope: number;
    intercept: number;
  };
}

// ============================================
// UPLOAD DOMAIN TYPES
// ============================================

export type UploadStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Upload {
  id: string;
  userId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  status: UploadStatus;
  progress: number;
  processedRows: number;
  totalRows: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  error?: string;
}

export interface UploadPreview {
  fileName: string;
  totalRows: number;
  columns: string[];
  validRows?: number;
  invalidRows?: number;
  sampleData: Record<string, any>[];
  estimatedDuplicates: number;
  validationWarnings: ValidationWarning[];
}

export interface ValidationWarning {
  row: number;
  column: string;
  message: string;
  severity: 'warning' | 'error';
}

export interface ExcelUploadRequest {
  file: File;
  skipDuplicates?: boolean;
  autoProcess?: boolean;
}

export interface UploadStatusResponse {
  uploadId: string;
  status: UploadStatus;
  progress: number;
  processedRows: number;
  totalRows: number;
  error?: string;
}

// ============================================
// CATEGORY TYPES
// ============================================

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon?: string;
  color?: string;
  isDefault: boolean;
}

// ============================================
// TIME SERIES & TREND TYPES
// ============================================

export interface TimeSeriesData {
  timestamp: string;
  value: number;
  label?: string;
}

export interface TrendAnalysis {
  direction: 'up' | 'down' | 'stable';
  percentageChange: number;
  absoluteChange: number;
  period: string;
}

export interface SpendingTrend {
  period: string;
  amount: number;
  category: TransactionCategory;
  trend: TrendAnalysis;
}

// ============================================
// PROBABILITY & RISK TYPES
// ============================================

export interface ProbabilityDistribution {
  type: 'normal' | 'binomial' | 'poisson' | 'exponential';
  parameters: Record<string, number>;
  confidenceLevel: number;
}

export interface RiskAssessment {
  overspendingRisk: number;
  incomeVolatility: number;
  savingsCapacity: number;
  riskLevel: 'low' | 'medium' | 'high';
  recommendations: string[];
}

export interface AnalyticsInterpretationItem {
  title: string;
  level: 'good' | 'info' | 'warning' | 'critical' | string;
  explanation: string;
}

export interface AnalyticsInterpretation {
  transactionType: string;
  items: AnalyticsInterpretationItem[];
}

export interface AnalyticsRecommendationItem {
  area: string;
  recommendation: string;
  rationale: string;
  priority: 'low' | 'medium' | 'high' | string;
}

export interface AnalyticsRecommendation {
  datasetType: string;
  recommendations: AnalyticsRecommendationItem[];
}
