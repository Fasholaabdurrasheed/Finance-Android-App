# Production-Grade API Integration Guide

## Architecture Overview

This guide documents the scalable API integration architecture for the Finance App mobile application built with React Native + Expo.

### Technology Stack
- **Frontend**: React Native + Expo + TypeScript
- **State Management**: Zustand (lightweight, performant)
- **HTTP Client**: Axios (with interceptors)
- **Storage**: AsyncStorage (for persistence)
- **API Pattern**: RESTful with JWT Authentication

## API Configuration

### Base URL Configuration
```typescript
// src/constants/index.ts
export const API_CONFIG = {
  BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://192.168.100.10:8000/api/v1',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};
```

Set `EXPO_PUBLIC_API_BASE_URL` in your `.env` file:
```bash
EXPO_PUBLIC_API_BASE_URL=http://YOUR_BACKEND_URL/api/v1
```

## Service Layer Architecture

### 1. API Client (src/services/api/client.ts)
The centralized Axios instance with:
- **Request Interceptor**: Automatically attaches JWT token from AsyncStorage
- **Response Interceptor**: Handles errors and retries failed requests
- **Error Handling**: Converts Axios errors to AppError with proper status codes
- **Token Management**: Clears expired tokens and triggers logout on 401

### 2. Service Classes (src/services/api/*.ts)
Each service encapsulates API calls for a specific domain:

#### AuthService
```typescript
authService.login(credentials)      // POST /auth/login
authService.register(credentials)    // POST /auth/register
authService.verifyToken()            // POST /auth/verify
authService.refreshToken(token)      // POST /auth/refresh
authService.logout()                 // POST /auth/logout
```

#### TransactionService
```typescript
transactionService.listTransactions(filters, page, pageSize)
transactionService.getTransaction(id)
transactionService.createTransaction(dto)
transactionService.updateTransaction(id, dto)
transactionService.deleteTransaction(id)
transactionService.bulkImportTransactions(transactions)
```

#### AnalyticsService
```typescript
analyticsService.getDescriptiveStats(category, startDate, endDate)
analyticsService.getDistributionAnalysis(category, startDate, endDate)
analyticsService.getSpendingTrends(startDate, endDate, groupBy)
analyticsService.getTimeSeries(metric, startDate, endDate, groupBy)
analyticsService.getProbabilityAndRisk(startDate, endDate)
analyticsService.getVisualizationData(chartType, startDate, endDate)
```

#### UploadService
```typescript
uploadService.previewExcelFile(file)
uploadService.uploadExcelFile(file, onProgress)
uploadService.getUploadStatus(uploadId)
uploadService.pollUploadStatus(uploadId)
uploadService.reprocessUpload(uploadId)
uploadService.downloadUpload(uploadId)
```

#### DashboardService
```typescript
dashboardService.getDashboardSummary(startDate, endDate)
dashboardService.getCachedDashboardSummary(forceRefresh)
```

#### NotificationService
```typescript
notificationService.listNotifications(page, pageSize)
notificationService.markAsRead(notificationId)
notificationService.markMultipleAsRead(ids)
notificationService.updatePreferences(preferences)
notificationService.scanNotifications()
```

## Authentication Flow

### 1. Login Flow
```
User Input (email, password)
  ↓
Validation (email regex, password strength)
  ↓
API Call: POST /auth/login
  ↓
Response: { user, token, refreshToken, expiresIn }
  ↓
Store in:
  - AsyncStorage (persisted)
  - useAuthStore (in-memory)
  - Axios header (Authorization: Bearer token)
  ↓
Navigate to Home Screen
```

### 2. Session Restoration
On app startup:
```
1. Load token from AsyncStorage
2. Verify token validity with POST /auth/verify
3. If valid: Set auth state and show home
4. If invalid: Clear storage and show login
5. If timeout: Show error and allow retry
```

### 3. Token Expiration Handling
When API returns 401:
```
1. Request interceptor catches error
2. Clears token and refreshToken
3. App navigation redirects to login
4. User must re-authenticate
```

## Hooks for API Integration

### useFetch - Base Hook
```typescript
const { data, isLoading, error, refetch } = useFetch(
  async () => apiCall(),
  {
    skip: false,
    refetchInterval: 30000, // Auto-refetch every 30s
    onSuccess: (data) => console.log('Success!', data),
    onError: (error) => console.error('Error!', error),
  }
);
```

### useTransactions - Transaction Management
```typescript
const {
  transactions,
  total,
  currentPage,
  pageSize,
  isLoading,
  error,
  setPage,
  applyFilters,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  refetch,
} = useTransactions();
```

### useDashboard - Dashboard Data
```typescript
const {
  summary,
  totalIncome,
  totalExpenses,
  currentBalance,
  monthlyTrend,
  spendingByCategory,
  recentTransactions,
  financialHealth,
  isLoading,
  error,
  refetch,
} = useDashboard(startDate, endDate);
```

### useAnalytics - Analytics Data
```typescript
const {
  descriptiveStats,
  spendingTrends,
  categoryAnalysis,
  isLoading,
  error,
} = useAnalytics(startDate, endDate);
```

### useUpload - File Uploads with Progress
```typescript
const {
  upload,
  preview,
  progress,
  isLoading,
  error,
  previewFile,
  uploadFile,
  pollStatus,
  reprocessUpload,
  reset,
} = useUpload();

// Preview before upload
const preview = await previewFile(file);

// Upload with progress callback
const upload = await uploadFile(file);

// Poll until completion
await pollStatus(uploadId);
```

### useNotifications - Notification Management
```typescript
const {
  notifications,
  total,
  unreadCount,
  isLoading,
  error,
  markAsRead,
  markMultipleAsRead,
  scanNewNotifications,
  refetch,
} = useNotifications();
```

## Error Handling Strategy

### AppError Class
```typescript
export class AppError extends Error {
  code: string;           // 'NETWORK_ERROR', 'VALIDATION_ERROR', etc.
  statusCode?: number;    // HTTP status code
  details?: Record<string, any>;  // Additional error details
}
```

### Error Handling in Components
```typescript
const { transactions, error } = useTransactions();

if (error) {
  return (
    <ErrorBoundary
      errorCode={error.code}
      message={error.message}
      details={error.details}
      onRetry={refetch}
    />
  );
}
```

### Retry Logic
Automatic retry on:
- Network errors (ECONNREFUSED, ENOTFOUND)
- Server errors (500, 502, 503, 504)
- Rate limiting (429)
- Request timeout (408)

Exponential backoff: delay = RETRY_DELAY × attempt_number

## State Management with Zustand

### Store Structure
```typescript
// Create a Zustand store
export const useTransactionStore = create<TransactionState>((set) => ({
  // State
  transactions: [],
  isLoading: false,
  error: null,

  // Actions
  setTransactions: (transactions) => set({ transactions }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));

// Use in components
const { transactions, setTransactions } = useTransactionStore();
```

### Combining Hooks and Stores
```typescript
export const useFetchTransactions = () => {
  const { setTransactions, setLoading, setError } = useTransactionStore();
  const { data, isLoading, error, refetch } = useFetch(
    async () => transactionService.listTransactions()
  );

  useEffect(() => {
    setTransactions(data?.items || []);
    setLoading(isLoading);
    setError(error?.message || null);
  }, [data, isLoading, error]);

  return { refetch };
};
```

## Data Transformation & Caching

### Response Transformers
Transform API responses into app-ready formats:

```typescript
// Transform raw API response
export const transformTransaction = (raw: any): Transaction => ({
  id: raw.id,
  userId: raw.user_id,
  type: raw.transaction_type,
  category: raw.category_name,
  amount: parseFloat(raw.amount),
  description: raw.description,
  date: new Date(raw.created_at).toISOString(),
  createdAt: raw.created_at,
  updatedAt: raw.updated_at,
});

// Use in service
const response = await apiClient.get(...);
const transactions = response.data.data.map(transformTransaction);
```

### Dashboard Caching
```typescript
// 5-minute cache for dashboard data
const cachedDashboard = await dashboardService.getCachedDashboardSummary();

// Force refresh if needed
const freshData = await dashboardService.getCachedDashboardSummary(true);

// Clear cache manually
dashboardService.clearCache();
```

## Performance Optimization

### 1. Lazy Loading
```typescript
// Load transactions on demand
const [transactions, setTransactions] = useState([]);
const [page, setPage] = useState(1);

const loadMore = async () => {
  const data = await transactionService.listTransactions({}, page + 1, 20);
  setTransactions(prev => [...prev, ...data.items]);
  setPage(page + 1);
};
```

### 2. Debouncing for Searches
```typescript
const [searchTerm, setSearchTerm] = useState('');
const debouncedSearch = useDebounce(searchTerm, 500);

useEffect(() => {
  if (debouncedSearch) {
    applyFilters({ description: debouncedSearch });
  }
}, [debouncedSearch]);
```

### 3. Memoization
```typescript
import { useMemo } from 'react';

const memoizedStats = useMemo(
  () => calculateStats(transactions),
  [transactions]
);
```

## Upload Integration

### Excel File Upload Flow
```
1. User selects file
2. Preview file: uploadService.previewExcelFile(file)
   - Show sample data, validation warnings
   - Allow user to confirm or cancel
3. Upload file: uploadService.uploadExcelFile(file, onProgress)
   - Show progress bar
4. Poll status: uploadService.pollUploadStatus(uploadId)
   - Check status every second
   - Stop when completed or failed
5. Display result to user
   - Success: Show imported transaction count
   - Failed: Show error details
   - Option to reprocess: uploadService.reprocessUpload(uploadId)
```

## Testing Strategy

### Unit Tests
```typescript
describe('TransactionService', () => {
  it('should fetch transactions with filters', async () => {
    const result = await transactionService.listTransactions(
      { category: 'food' },
      1,
      20
    );
    expect(result.items).toBeDefined();
    expect(result.total).toBeGreaterThanOrEqual(0);
  });
});
```

### Integration Tests
```typescript
describe('Transaction Flow', () => {
  it('should create and fetch a transaction', async () => {
    const created = await transactionService.createTransaction({
      type: 'expense',
      category: 'food',
      amount: 25.50,
      description: 'Lunch',
      date: new Date().toISOString(),
    });
    
    const fetched = await transactionService.getTransaction(created.id);
    expect(fetched.id).toBe(created.id);
  });
});
```

## Deployment Checklist

- [ ] Set `EXPO_PUBLIC_API_BASE_URL` to production backend URL
- [ ] Disable debug logging in production
- [ ] Enable token refresh mechanism
- [ ] Test 401 token expiration flow
- [ ] Test network error handling
- [ ] Test upload with large files
- [ ] Verify cache duration settings
- [ ] Setup error tracking (Sentry, Bugsnag)
- [ ] Monitor API response times
- [ ] Setup CI/CD for automated builds

## Key Files Reference

- API Client: `src/services/api/client.ts`
- Services: `src/services/api/*.ts`
- Hooks: `src/hooks/*.ts`
- Stores: `src/store/*.ts`
- Types: `src/types/index.ts`
- Constants: `src/constants/index.ts`
- Error Handling: `src/utils/errorHandler.ts`
- Logger: `src/utils/logger.ts`

## Common Issues & Solutions

### Issue: Token Not Being Attached to Requests
**Solution**: Check that `storageService.getItem(STORAGE_KEYS.AUTH_TOKEN)` returns token in request interceptor

### Issue: Infinite Redirect Loop on 401
**Solution**: Ensure 401 handler doesn't trigger for login/register endpoints

### Issue: Upload Timeout
**Solution**: Increase `API_CONFIG.TIMEOUT` or implement chunked upload for large files

### Issue: Race Conditions in Pagination
**Solution**: Add abort controller to cancel previous requests when new page is loaded

## Support & Contributing

For issues or improvements, contact the engineering team.
