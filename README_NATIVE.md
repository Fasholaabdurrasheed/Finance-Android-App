# Finance App - React Native & Expo

A production-grade financial intelligence and analytics mobile application built with React Native, Expo, and TypeScript.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/yarn
- Expo CLI: `npm install -g expo-cli`
- iOS: Xcode (for iOS development)
- Android: Android Studio (for Android development)

### Installation

1. **Install Dependencies**
```bash
npm install
# or
yarn install
```

2. **Setup Environment**
```bash
cp .env.example .env
# Edit .env with your API configuration
```

3. **Start Development Server**
```bash
# Using Expo Go (easiest)
npm start

# Or specific platform
npm run android  # Android emulator
npm run ios     # iOS simulator
npm run web     # Web (development)
```

4. **Run on Device**
```bash
# Scan QR code with Expo Go app on your phone
npm start
```

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── common/         # Basic components (Button, Input, Card, etc)
│   ├── charts/         # Chart components (LineChart, BarChart, etc)
│   └── analytics/      # Analytics-specific components
├── screens/            # App screens/pages
│   ├── auth/          # Authentication screens
│   ├── dashboard/     # Dashboard screen
│   ├── analytics/     # Analytics screens
│   ├── business/      # Business monitoring screens
│   ├── notifications/ # Notifications screens
│   └── transactions/  # Transaction management screens
├── navigation/         # Navigation configuration
├── services/          # API and external services
│   ├── api/          # API endpoints and clients
│   └── storage.ts    # Local storage service
├── store/             # Zustand state management
├── hooks/             # Custom React hooks
├── context/           # React Context (for global state)
├── utils/             # Utility functions
│   ├── formatters.ts  # Number/date formatting
│   ├── validators.ts  # Input validation
│   ├── calculations.ts # Financial calculations
│   └── errorHandler.ts # Error handling
├── constants/         # App constants and configs
├── types/             # TypeScript type definitions
├── theme/             # Design system and styling
└── App.tsx            # Main app component
```

## 🎨 Design System

### Colors
- **Primary**: `#FF8C00` (Orange)
- **Secondary**: `#FFA500` (Light Orange)
- **Success**: `#4CAF50` (Green)
- **Error**: `#FF5252` (Red)
- **Warning**: `#FFC107` (Yellow)

### Typography
- **Headings**: H1-H6 with varying sizes (24-32px)
- **Body**: Regular body text (14-16px)
- **Labels**: Small labels (12-14px)

### Spacing System
- **xs**: 4px
- **sm**: 8px
- **md**: 16px
- **lg**: 24px
- **xl**: 32px

## 🔐 Authentication

The app uses JWT-based authentication with secure token storage:

1. **Login**: User enters credentials
2. **Token Storage**: JWT tokens stored securely in AsyncStorage
3. **Token Refresh**: Automatic token refresh on expiration
4. **Protected Routes**: Navigation guards ensure authenticated access

### Login Flow
```
User Input → Validation → API Call → Token Storage → Navigation
```

## 📊 Key Features

### Dashboard
- Financial summary (income, expenses, balance)
- Monthly trends visualization
- Spending breakdown by category
- Recent transactions list
- Financial health indicators

### Analytics
- Statistical metrics (mean, median, mode, variance, etc)
- Distribution analysis with histograms
- Box plots and quartile analysis
- Multiple visualization types
- Time range filtering

### Business Monitoring
- Sales trends and revenue analytics
- Growth analysis (daily, monthly, yearly)
- Cashflow monitoring
- Anomaly detection and alerts
- Key business metrics

### Transactions Management
- Add/edit/delete transactions
- Category-based filtering
- Date range filtering
- Excel file upload for batch import
- Transaction export to CSV/Excel

### Notifications
- Real-time alerts
- Spending warnings
- Anomaly detection notifications
- Weekly/monthly summaries
- Notification preferences

## 🔌 API Integration

### Base URL Configuration
Set in `.env` file:
```
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000/v1
EXPO_PUBLIC_API_TIMEOUT=30000
```

### API Endpoints Structure
```
/auth/login                    - User login
/auth/register                 - User registration
/dashboard/summary             - Dashboard data
/transactions                  - Transaction CRUD
/analytics/statistics          - Statistical metrics
/business/metrics              - Business metrics
/notifications                 - Notifications
```

### Request/Response Pattern
```typescript
// All API responses follow this pattern
{
  success: boolean;
  data: T;
  message?: string;
}

// Error responses
{
  code: string;
  message: string;
  details?: Record<string, any>;
}
```

## 🎯 State Management (Zustand)

Zustand provides lightweight, efficient state management:

```typescript
// Example: Using auth store
import { useAuthStore } from '@store/useAuthStore';

const { user, token, isAuthenticated, login, logout } = useAuthStore();
```

### Available Stores
- `useAuthStore` - Authentication state
- `useDashboardStore` - Dashboard data
- `useTransactionStore` - Transactions
- `useAnalyticsStore` - Analytics data
- `useBusinessStore` - Business metrics
- `useNotificationStore` - Notifications

## 🪝 Custom Hooks

### useAuth
Handles authentication logic, login, register, and token management.

### useFetch
Generic hook for API data fetching with loading/error states.

### useDebounce
Debounces value changes for search/filter inputs.

### useLocalStorage
Wrapper around AsyncStorage for persistent local storage.

### useDateRange
Helper for managing date range selections.

### useFinancialCalculations
Calculates financial metrics from transaction data.

## 📱 Responsive Design

The app is optimized for mobile-first design with:
- SafeAreaView for notch/system bar handling
- Flexible layouts using flex and percentages
- Responsive font sizes
- Touch-optimized buttons and inputs

## 🚀 Building for Production

### EAS Build (Managed Service)
```bash
# Install EAS CLI
npm install -g eas-cli

# Build for iOS
eas build --platform ios --auto-submit

# Build for Android
eas build --platform android

# Build both
eas build --platform all
```

### Local Build
```bash
# iOS
eas build --platform ios --local

# Android
eas build --platform android --local
```

## 🧪 Testing

Run tests using Jest:
```bash
npm test
```

## 📝 Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow naming conventions:
  - Components: PascalCase
  - Functions: camelCase
  - Constants: UPPER_SNAKE_CASE
  
### Component Structure
```typescript
// Imports
import React from 'react';
import { View, StyleSheet } from 'react-native';

// Props Interface
interface MyComponentProps {
  title: string;
}

// Component
const MyComponent: React.FC<MyComponentProps> = ({ title }) => {
  return <View><Text>{title}</Text></View>;
};

// Styles
const styles = StyleSheet.create({
  container: {},
});

export default MyComponent;
```

### Error Handling
All errors are handled through the centralized `errorHandler` utility:

```typescript
try {
  const data = await apiClient.get('/endpoint');
} catch (error) {
  const appError = handleApiError(error);
  console.error(appError.message);
}
```

## 🔄 Performance Optimization

- **Memoization**: Use React.memo() for list items
- **Lazy Loading**: Code splitting and lazy component loading
- **FlatList**: Optimized list rendering with virtualization
- **Image Caching**: Automatic image caching
- **Bundle Size**: Tree shaking and code splitting

## 🐛 Debugging

### Logger Utility
```typescript
import { logger } from '@utils/logger';

logger.log('Message', data);
logger.error('Error message', error);
logger.warn('Warning message');
```

### DevTools
Enable Redux DevTools for state inspection:
```bash
# In development mode, Zustand state is logged to console
```

## 📚 API Documentation

Refer to `ARCHITECTURE.md` for detailed API documentation and endpoint specifications.

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Commit changes: `git commit -am 'Add my feature'`
3. Push to branch: `git push origin feature/my-feature`
4. Submit a pull request

## 📄 License

Proprietary - Finance App

## 🆘 Troubleshooting

### Issue: Module not found
**Solution**: Clear cache and reinstall
```bash
npm cache clean --force
rm -rf node_modules
npm install
```

### Issue: Port already in use
**Solution**: Kill the process or use different port
```bash
# Change port in metro.config.js or run:
npm start -- --port 8081
```

### Issue: API connection errors
**Solution**: Verify API_BASE_URL in .env and ensure backend is running

## 📞 Support

For support, email support@financeapp.com or check documentation.

---

**Built with ❤️ using React Native and Expo**
