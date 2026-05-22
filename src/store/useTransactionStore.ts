import { create } from 'zustand';
import type { Transaction, PaginatedResponse } from '@types';

interface TransactionState {
  transactions: Transaction[];
  currentPage: number;
  pageSize: number;
  totalItems: number;
  hasMore: boolean;
  isLoading: boolean;
  error: string | null;
  selectedTransaction: Transaction | null;

  // Actions
  setTransactions: (transactions: Transaction[]) => void;
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (transaction: Transaction) => void;
  deleteTransaction: (id: string) => void;
  setPagination: (page: number, pageSize: number, total: number, hasMore: boolean) => void;
  setSelectedTransaction: (transaction: Transaction | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useTransactionStore = create<TransactionState>((set) => ({
  transactions: [],
  currentPage: 1,
  pageSize: 20,
  totalItems: 0,
  hasMore: false,
  isLoading: false,
  error: null,
  selectedTransaction: null,

  setTransactions: (transactions) => set({ transactions, error: null }),
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [transaction, ...state.transactions],
      totalItems: state.totalItems + 1,
    })),
  updateTransaction: (transaction) =>
    set((state) => ({
      transactions: state.transactions.map((t) => (t.id === transaction.id ? transaction : t)),
    })),
  deleteTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
      totalItems: Math.max(0, state.totalItems - 1),
    })),
  setPagination: (page, pageSize, total, hasMore) =>
    set({ currentPage: page, pageSize, totalItems: total, hasMore }),
  setSelectedTransaction: (transaction) => set({ selectedTransaction: transaction }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
  reset: () =>
    set({
      transactions: [],
      currentPage: 1,
      pageSize: 20,
      totalItems: 0,
      hasMore: false,
      isLoading: false,
      error: null,
      selectedTransaction: null,
    }),
}));
