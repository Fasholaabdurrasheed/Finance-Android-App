# Finance App - Quick Start Guide

## 5-Minute Setup

### 1. Configure Backend URL

```bash
# Edit .env file in project root
EXPO_PUBLIC_API_BASE_URL=http://YOUR_BACKEND_URL/api/v1
EXPO_PUBLIC_API_TIMEOUT=30000
```

**Example for local development:**
```bash
EXPO_PUBLIC_API_BASE_URL=http://192.168.100.10:8000/api/v1
```

**Example for production:**
```bash
EXPO_PUBLIC_API_BASE_URL=https://api.financeapp.com/api/v1
```

### 2. Start the App

```bash
# Install dependencies
npm install
# or
yarn install

# Start Expo
npm run dev
# or
yarn dev
```

### 3. Test API Connection

Open DevTools and check logs:
- ✅ Token should be attached to all requests
- ✅ Dashboard should load with real data
- ✅ Network requests should show in DevTools

---

## Common Tasks

### 🔐 Login

```typescript
import { useAuth } from '@hooks/useAuth';

export const LoginScreen = () => {
  const { login, isLoading, error } = useAuth();

  const handleLogin = async () => {
    try {
      await login({
        email: 'user@example.com',
        password: 'password123',
      });
      // Auto-navigated to home
    } catch (err) {
      console.error('Login failed:', err.message);
    }
  };

  return (
    <View>
      {error && <Text style={styles.error}>{error}</Text>}
      <Button onPress={handleLogin} disabled={isLoading}>
        {isLoading ? 'Logging in...' : 'Login'}
      </Button>
    </View>
  );
};
```

### 📋 List Transactions

```typescript
import { useTransactions } from '@hooks/useTransactions';

export const TransactionsList = () => {
  const { transactions, isLoading, refetch } = useTransactions();

  return (
    <FlatList
      data={transactions}
      renderItem={({ item }) => (
        <Text>{item.category}: {item.amount}</Text>
      )}
      onRefresh={refetch}
      refreshing={isLoading}
    />
  );
};
```

### ➕ Create Transaction

```typescript
import { useTransactions } from '@hooks/useTransactions';

const { createTransaction } = useTransactions();

await createTransaction({
  type: 'expense',
  category: 'food',
  amount: 25.50,
  description: 'Lunch',
  date: new Date().toISOString(),
});
```

### 📊 Display Dashboard

```typescript
import { useDashboard } from '@hooks/useDashboard';

export const Dashboard = () => {
  const {
    totalIncome,
    totalExpenses,
    currentBalance,
    monthlyTrend,
    isLoading,
  } = useDashboard();

  if (isLoading) return <LoadingSpinner />;

  return (
    <View>
      <Text>Income: {totalIncome}</Text>
      <Text>Expenses: {totalExpenses}</Text>
      <Text>Balance: {currentBalance}</Text>
      <LineChart data={monthlyTrend} />
    </View>
  );
};
```

### 📈 Get Analytics

```typescript
import { useAnalytics } from '@hooks/useAnalytics';

export const Analytics = () => {
  const { descriptiveStats, spendingTrends, categoryAnalysis } = 
    useAnalytics('2024-01-01', '2024-01-31');

  return (
    <View>
      <Text>Mean: {descriptiveStats?.mean}</Text>
      <Text>Median: {descriptiveStats?.median}</Text>
    </View>
  );
};
```

### 📤 Upload Excel File

```typescript
import { useUpload } from '@hooks/useUpload';

export const UploadScreen = () => {
  const { uploadFile, progress, isLoading, previewFile } = useUpload();

  const handleUpload = async (file: File) => {
    // Preview first
    const preview = await previewFile(file);
    console.log('Sample:', preview.sampleData);

    // Upload with progress
    const upload = await uploadFile(file);
    console.log(`Uploaded: ${progress}%`);
  };

  return (
    <View>
      <Text>Upload: {progress}%</Text>
      <Button onPress={pickFile}>Select Excel File</Button>
    </View>
  );
};
```

### 🔔 List Notifications

```typescript
import { useNotifications } from '@hooks/useNotifications';

export const NotificationsList = () => {
  const { notifications, unreadCount, markAsRead } = useNotifications();

  return (
    <View>
      <Text>Unread: {unreadCount}</Text>
      {notifications.map((notif) => (
        <TouchableOpacity key={notif.id} onPress={() => markAsRead(notif.id)}>
          <Text>{notif.message}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};
```

---

## API Endpoints Reference

| Endpoint | Service Method | Hook |
|----------|---|---|
| `POST /auth/login` | `authService.login()` | `useAuth()` |
| `POST /auth/register` | `authService.register()` | `useAuth()` |
| `GET /transactions` | `transactionService.listTransactions()` | `useTransactions()` |
| `POST /transactions` | `transactionService.createTransaction()` | `useTransactions()` |
| `DELETE /transactions/{id}` | `transactionService.deleteTransaction()` | `useTransactions()` |
| `GET /dashboard/summary` | `dashboardService.getDashboardSummary()` | `useDashboard()` |
| `GET /analytics/*` | `analyticsService.*()` | `useAnalytics()` |
| `POST /uploads` | `uploadService.uploadExcelFile()` | `useUpload()` |
| `GET /notifications` | `notificationService.listNotifications()` | `useNotifications()` |

---

## Debugging Tips

### View All Network Requests
```typescript
// In src/utils/logger.ts, enable detailed logging
const isDev = true;

// Then check console for:
// ✓ GET /transactions 200 OK
// ✓ POST /transactions 201 Created
// ✗ GET /dashboard 401 Unauthorized
```

### Check AsyncStorage
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// See stored values
const token = await AsyncStorage.getItem('auth_token');
console.log('Token:', token);

// Clear all (for testing)
await AsyncStorage.clear();
```

### Test Error Handling
```typescript
// Intentionally cause error to test handling
try {
  await transactionService.getTransaction('invalid-id');
} catch (err) {
  console.error('Expected error:', err.code, err.message);
}
```

---

## Performance Tips

### 1. Enable Data Caching
```typescript
// Dashboard data is auto-cached for 5 minutes
const data = await dashboardService.getCachedDashboardSummary();

// Force refresh
const fresh = await dashboardService.getCachedDashboardSummary(true);
```

### 2. Use Pagination
```typescript
const { transactions, setPage } = useTransactions();

// Pagination happens automatically with page size 20
// Load more as user scrolls
<FlatList
  onEndReached={() => setPage(currentPage + 1)}
/>
```

### 3. Debounce Search
```typescript
import { useDebounce } from '@hooks/useDebounce';

const [search, setSearch] = useState('');
const debouncedSearch = useDebounce(search, 500);

useEffect(() => {
  applyFilters({ description: debouncedSearch });
}, [debouncedSearch]);
```

---

## Troubleshooting

### ❌ "Network Error" on Every Request
**Check:** Backend URL is correct in `.env`
```bash
EXPO_PUBLIC_API_BASE_URL=http://YOUR_IP:8000/api/v1
```

### ❌ "Invalid Token" Error
**Check:** Token is saved after login
```bash
# In debugging console
const token = await AsyncStorage.getItem('auth_token');
console.log(token); // Should not be null
```

### ❌ "Upload Timeout"
**Increase:** Timeout in `src/constants/index.ts`
```typescript
export const API_CONFIG = {
  TIMEOUT: 60000, // 60 seconds
};
```

### ❌ "401 Unauthorized" on Auth Endpoints
**Check:** Login/Register endpoints don't require token
```typescript
// In client.ts - exclude auth endpoints
if (!config.url?.includes('/auth/')) {
  // Add token
}
```

---

## Next Steps

1. ✅ Configure backend URL (`.env`)
2. ✅ Start the app (`npm run dev`)
3. ✅ Test login (should persist across restarts)
4. ✅ Test dashboard (should show real data)
5. ✅ Test creating/deleting transactions
6. ✅ Setup error tracking (Sentry, Bugsnag)
7. ✅ Deploy to TestFlight/Play Store
8. ✅ Monitor production errors

---

## File Structure Quick Reference

```
src/
├── services/api/           # API calls (Transactions, Analytics, etc.)
├── hooks/                  # Custom hooks (useTransactions, useDashboard, etc.)
├── screens/                # UI screens (Dashboard, Transactions, etc.)
├── components/             # Reusable components (Card, Button, etc.)
├── store/                  # Zustand state stores
├── types/                  # TypeScript interfaces
├── constants/              # Config, endpoints, messages
├── utils/                  # Helpers (error handler, logger, formatters)
└── theme/                  # Design system (colors, spacing, typography)
```

---

## API Documentation Links

- **Transactions:** See `src/services/api/transactions.ts`
- **Analytics:** See `src/services/api/analytics.ts`
- **Dashboard:** See `src/services/api/dashboard.ts`
- **Upload:** See `src/services/api/uploads.ts`
- **Notifications:** See `src/services/api/notifications.ts`

---

## Support

- 📖 Full guide: `API_INTEGRATION_GUIDE.md`
- 🏗️ Architecture: `PRODUCTION_READY.md`
- 📋 Example screens: `src/screens/dashboard/`, `src/screens/transactions/`

**You're all set! 🚀**
