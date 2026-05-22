import { apiClient } from './client';
import { API_ENDPOINTS } from '../../constants';
import type {
  Transaction,
  CreateTransactionDTO,
  TransactionFilters,
  PaginatedResponse,
  ApiResponse,
} from '@types';

type RawTransaction = {
  amount: string | number;
  category_id: number;
  description: string;
  id: number | string;
  transaction_date: string;
  type: 'income' | 'expense';
  category_name?: string;
};

type RawTransactionListResponse =
  | RawTransaction[]
  | {
      items?: RawTransaction[];
      total?: number;
      page?: number;
      pageSize?: number;
      hasMore?: boolean;
      data?: RawTransaction[];
    };

const parseAmount = (value: string | number | null | undefined): number => Number(value ?? 0);

const formatCategoryLabel = (transaction: RawTransaction): string => {
  if (transaction.category_name) {
    return transaction.category_name;
  }

  return `Category ${transaction.category_id}`;
};

const mapTransaction = (transaction: RawTransaction): Transaction => ({
  id: String(transaction.id),
  userId: '',
  type: transaction.type,
  category: formatCategoryLabel(transaction),
  categoryId: transaction.category_id ? String(transaction.category_id) : undefined,
  amount: parseAmount(transaction.amount),
  description: transaction.description,
  date: transaction.transaction_date,
  createdAt: transaction.transaction_date,
  updatedAt: transaction.transaction_date,
});

const normalizeTransactionList = (
  responseData: RawTransactionListResponse,
  page: number,
  pageSize: number
): PaginatedResponse<Transaction> => {
  const rawItems = Array.isArray(responseData)
    ? responseData
    : responseData.items ?? responseData.data ?? [];
  const items = rawItems.map(mapTransaction);

  if (Array.isArray(responseData)) {
    return {
      items,
      total: items.length,
      page,
      pageSize,
      hasMore: false,
    };
  }

  return {
    items,
    total: responseData.total ?? items.length,
    page: responseData.page ?? page,
    pageSize: responseData.pageSize ?? pageSize,
    hasMore: responseData.hasMore ?? false,
  };
};

/**
 * Transaction Service - Handles all transaction-related API calls
 * Features:
 * - List transactions with filtering and pagination
 * - CRUD operations on transactions
 * - Bulk import transactions
 * - Export transactions
 */
class TransactionService {
  /**
   * Fetch transactions with optional filters and pagination
   * @param filters Optional filters (dates, category, type, amount range)
   * @param page Page number (default: 1)
   * @param pageSize Items per page (default: 20)
   */
  async listTransactions(
    filters?: Omit<TransactionFilters, 'page' | 'pageSize'>,
    page: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResponse<Transaction>> {
    const params = {
      page,
      pageSize,
      ...filters,
    };

    const response = await apiClient.get<RawTransactionListResponse | ApiResponse<PaginatedResponse<Transaction>>>(
      API_ENDPOINTS.TRANSACTIONS.LIST,
      { params }
    );

    if (Array.isArray(response.data) || (response.data && typeof response.data === 'object' && ('items' in response.data || 'data' in response.data))) {
      return normalizeTransactionList(response.data as RawTransactionListResponse, page, pageSize);
    }

    if (
      response.data &&
      typeof response.data === 'object' &&
      'success' in response.data &&
      'data' in response.data
    ) {
      const wrappedResponse = response.data as unknown as ApiResponse<PaginatedResponse<Transaction>>;

      if (wrappedResponse.data) {
        return wrappedResponse.data;
      }
    }

    return {
      items: [],
      total: 0,
      page,
      pageSize,
      hasMore: false,
    };
  }

  /**
   * Get a single transaction by ID
   */
  async getTransaction(id: string): Promise<Transaction> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.TRANSACTIONS.DETAIL(id)
    );
    const payload = response.data?.data ?? response.data;
    return mapTransaction(payload);
  }

  /**
   * Create a new transaction
   */
  async createTransaction(data: CreateTransactionDTO): Promise<Transaction> {
    const response = await apiClient.post<any>(
      API_ENDPOINTS.TRANSACTIONS.CREATE,
      {
        amount: data.amount,
        type: data.type,
        transaction_date: data.date,
        description: data.description,
      }
    );
    const payload = response.data?.data ?? response.data;
    return mapTransaction(payload);
  }

  /**
   * Update an existing transaction
   */
  async updateTransaction(id: string, data: Partial<CreateTransactionDTO>): Promise<Transaction> {
    const response = await apiClient.put<any>(
      API_ENDPOINTS.TRANSACTIONS.UPDATE(id),
      {
        amount: data.amount,
        type: data.type,
        transaction_date: data.date,
        description: data.description,
      }
    );
    const payload = response.data?.data ?? response.data;
    return mapTransaction(payload);
  }

  /**
   * Delete a transaction
   */
  async deleteTransaction(id: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.TRANSACTIONS.DELETE(id));
  }

  /**
   * Bulk import transactions
   */
  async bulkImportTransactions(
    transactions: CreateTransactionDTO[]
  ): Promise<{ imported: number; failed: number; errors?: Record<number, string> }> {
    const response = await apiClient.post<any>(API_ENDPOINTS.TRANSACTIONS.BULK_IMPORT, {
      transactions: transactions.map((item) => ({
        amount: item.amount,
        type: item.type,
        transaction_date: item.date,
        description: item.description,
      })),
    });

    const payload = response.data?.data ?? response.data;
    const errorsArray: string[] = Array.isArray(payload?.errors) ? payload.errors : [];
    const errorsMap: Record<number, string> = {};
    errorsArray.forEach((message, index) => {
      errorsMap[index] = message;
    });

    return {
      imported: Number(payload?.created_count ?? payload?.imported ?? 0),
      failed: Number(payload?.failed_count ?? payload?.failed ?? 0),
      errors: Object.keys(errorsMap).length > 0 ? errorsMap : undefined,
    };
  }
}

export const transactionService = new TransactionService();

export default transactionService;
