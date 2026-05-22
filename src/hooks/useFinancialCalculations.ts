import { useMemo } from 'react';
import type { Transaction } from '@types';
import {
  calculateTotalIncome,
  calculateTotalExpenses,
  calculateBalance,
  calculateCategoryBreakdown,
  calculateSavingsRate,
  calculateExpenseRatio,
  calculateMonthlyTrend,
} from '@utils/calculations';

export const useFinancialCalculations = (transactions: Transaction[]) => {
  const totalIncome = useMemo(() => calculateTotalIncome(transactions), [transactions]);
  const totalExpenses = useMemo(() => calculateTotalExpenses(transactions), [transactions]);
  const balance = useMemo(() => calculateBalance(transactions), [transactions]);
  const categoryBreakdown = useMemo(() => calculateCategoryBreakdown(transactions), [transactions]);
  const savingsRate = useMemo(() => calculateSavingsRate(transactions), [transactions]);
  const expenseRatio = useMemo(() => calculateExpenseRatio(transactions), [transactions]);
  const monthlyTrend = useMemo(() => calculateMonthlyTrend(transactions), [transactions]);

  return {
    totalIncome,
    totalExpenses,
    balance,
    categoryBreakdown,
    savingsRate,
    expenseRatio,
    monthlyTrend,
  };
};
