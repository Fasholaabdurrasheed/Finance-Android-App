import { useCallback, useState } from 'react';
import { useFetch } from './useFetch';
import { transactionService } from '@services/api/transactions';
import type { Transaction, CreateTransactionDTO, TransactionFilters } from '@types';
import { AppError } from '@utils/errorHandler';

interface UseTransactionsState {
  transactions: Transaction[];
  total: number;
  currentPage: number;
  pageSize: number;
  isLoading: boolean;
  error: AppError | null;
}

/**
 * Hook for managing transaction data and operations
 * Provides transactions list, pagination, filtering, and CRUD operations
 */
export const useTransactions = (initialFilters?: TransactionFilters) => {
  const [page, setPage] = useState(initialFilters?.page || 1);
  const [pageSize, setPageSize] = useState(initialFilters?.pageSize || 20);
  const [filters, setFilters] = useState<TransactionFilters | undefined>(initialFilters);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);

  const fetchTransactions = useCallback(async () => {
      const result = await transactionService.listTransactions(
        { ...filters, page, pageSize },
        page,
        pageSize
      );
      setTransactions(result.items);
      setTotal(result.total);
      return result;
    },
    [filters, page, pageSize]
  );

  const { data, isLoading, error, refetch } = useFetch(
    fetchTransactions,
    {
      skip: false,
    }
  );

  const createTransaction = useCallback(
    async (dto: CreateTransactionDTO): Promise<Transaction> => {
      const transaction = await transactionService.createTransaction(dto);
      setTransactions((prev) => [transaction, ...prev]);
      setTotal((prev) => prev + 1);
      return transaction;
    },
    []
  );

  const updateTransaction = useCallback(
    async (id: string, dto: Partial<CreateTransactionDTO>): Promise<Transaction> => {
      const updated = await transactionService.updateTransaction(id, dto);
      setTransactions((prev) =>
        prev.map((t) => (t.id === id ? updated : t))
      );
      return updated;
    },
    []
  );

  const deleteTransaction = useCallback(async (id: string): Promise<void> => {
    await transactionService.deleteTransaction(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setTotal((prev) => prev - 1);
  }, []);

  const applyFilters = useCallback(
    (newFilters: Partial<TransactionFilters>) => {
      setFilters((prev) => ({ ...prev, ...newFilters }));
      setPage(1);
    },
    []
  );

  return {
    transactions,
    total,
    currentPage: page,
    pageSize,
    isLoading,
    error,
    setPage,
    setPageSize,
    applyFilters,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    refetch,
  };
};

/**
 * Hook for a single transaction
 */
export const useTransaction = (id: string) => {
  const fetchTransaction = useCallback(() => transactionService.getTransaction(id), [id]);

  const { data: transaction, isLoading, error, refetch } = useFetch(fetchTransaction);

  return {
    transaction,
    isLoading,
    error,
    refetch,
  };
};
