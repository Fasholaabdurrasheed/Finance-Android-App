import type { StatisticalMetrics, Transaction } from '@types';

/**
 * Financial Calculations
 */

export const calculateTotalIncome = (transactions: Transaction[]): number => {
  return transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
};

export const calculateTotalExpenses = (transactions: Transaction[]): number => {
  return transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
};

export const calculateBalance = (transactions: Transaction[]): number => {
  const income = calculateTotalIncome(transactions);
  const expenses = calculateTotalExpenses(transactions);
  return income - expenses;
};

export const calculateCategoryBreakdown = (transactions: Transaction[]): Record<string, number> => {
  return transactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);
};

export const calculateMonthlyTrend = (
  transactions: Transaction[]
): Record<string, { income: number; expense: number; balance: number }> => {
  return transactions.reduce((acc, t) => {
    const date = new Date(t.date);
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    if (!acc[month]) {
      acc[month] = { income: 0, expense: 0, balance: 0 };
    }

    if (t.type === 'income') {
      acc[month].income += t.amount;
    } else {
      acc[month].expense += t.amount;
    }

    acc[month].balance = acc[month].income - acc[month].expense;
    return acc;
  }, {} as Record<string, { income: number; expense: number; balance: number }>);
};

export const calculateAverageMonthlyExpense = (transactions: Transaction[]): number => {
  const monthlyData = calculateMonthlyTrend(transactions);
  const totalExpense = Object.values(monthlyData).reduce((sum, m) => sum + m.expense, 0);
  return Object.keys(monthlyData).length > 0 ? totalExpense / Object.keys(monthlyData).length : 0;
};

export const calculateSavingsRate = (transactions: Transaction[]): number => {
  const income = calculateTotalIncome(transactions);
  const expenses = calculateTotalExpenses(transactions);
  return income > 0 ? ((income - expenses) / income) * 100 : 0;
};

export const calculateExpenseRatio = (transactions: Transaction[]): number => {
  const income = calculateTotalIncome(transactions);
  const expenses = calculateTotalExpenses(transactions);
  return income > 0 ? (expenses / income) * 100 : 0;
};

/**
 * Statistical Calculations
 */

export const calculateMean = (values: number[]): number => {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
};

export const calculateMedian = (values: number[]): number => {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

export const calculateMode = (values: number[]): number => {
  if (values.length === 0) return 0;
  const freq: Record<number, number> = {};
  let maxFreq = 0;
  let mode = values[0];

  for (const value of values) {
    freq[value] = (freq[value] || 0) + 1;
    if (freq[value] > maxFreq) {
      maxFreq = freq[value];
      mode = value;
    }
  }

  return mode;
};

export const calculateVariance = (values: number[]): number => {
  if (values.length === 0) return 0;
  const mean = calculateMean(values);
  const squaredDiffs = values.map((v) => Math.pow(v - mean, 2));
  return squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
};

export const calculateStandardDeviation = (values: number[]): number => {
  return Math.sqrt(calculateVariance(values));
};

export const calculateQuartiles = (values: number[]): { q1: number; q3: number } => {
  if (values.length === 0) return { q1: 0, q3: 0 };
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const q1Values = sorted.slice(0, mid);
  const q3Values = sorted.slice(mid);
  return {
    q1: calculateMedian(q1Values),
    q3: calculateMedian(q3Values),
  };
};

export const calculateSkewness = (values: number[]): number => {
  if (values.length < 3) return 0;
  const mean = calculateMean(values);
  const std = calculateStandardDeviation(values);
  if (std === 0) return 0;
  const cubed = values.reduce((sum, v) => sum + Math.pow((v - mean) / std, 3), 0);
  return cubed / values.length;
};

export const calculateKurtosis = (values: number[]): number => {
  if (values.length < 4) return 0;
  const mean = calculateMean(values);
  const std = calculateStandardDeviation(values);
  if (std === 0) return 0;
  const fourth = values.reduce((sum, v) => sum + Math.pow((v - mean) / std, 4), 0);
  return fourth / values.length - 3;
};

export const calculateStatistics = (values: number[]): StatisticalMetrics => {
  if (values.length === 0) {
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

  const sorted = [...values].sort((a, b) => a - b);
  const { q1, q3 } = calculateQuartiles(values);
  const mean = calculateMean(values);
  const std = calculateStandardDeviation(values);

  return {
    mean,
    median: calculateMedian(values),
    mode: calculateMode(values),
    variance: calculateVariance(values),
    standardDeviation: std,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    q1,
    q3,
    iqr: q3 - q1,
    skewness: calculateSkewness(values),
    kurtosis: calculateKurtosis(values),
  };
};

/**
 * Percentage Change Calculations
 */

export const calculatePercentageChange = (oldValue: number, newValue: number): number => {
  if (oldValue === 0) return 0;
  return ((newValue - oldValue) / oldValue) * 100;
};

export const calculateGrowthRate = (values: number[]): number => {
  if (values.length < 2 || values[0] === 0) return 0;
  const startValue = values[0];
  const endValue = values[values.length - 1];
  return ((endValue - startValue) / startValue) * 100;
};

/**
 * Comparison Calculations
 */

export const compareArrays = (array1: number[], array2: number[]): { correlation: number; covariance: number } => {
  if (array1.length !== array2.length || array1.length === 0) {
    return { correlation: 0, covariance: 0 };
  }

  const mean1 = calculateMean(array1);
  const mean2 = calculateMean(array2);
  const std1 = calculateStandardDeviation(array1);
  const std2 = calculateStandardDeviation(array2);

  let covariance = 0;
  for (let i = 0; i < array1.length; i++) {
    covariance += (array1[i] - mean1) * (array2[i] - mean2);
  }
  covariance /= array1.length;

  const correlation = std1 === 0 || std2 === 0 ? 0 : covariance / (std1 * std2);

  return { correlation, covariance };
};

/**
 * Anomaly Detection
 */

export const detectAnomalies = (values: number[], threshold: number = 3): number[] => {
  if (values.length === 0) return [];

  const mean = calculateMean(values);
  const std = calculateStandardDeviation(values);

  if (std === 0) return [];

  return values.filter((v) => Math.abs((v - mean) / std) > threshold);
};
