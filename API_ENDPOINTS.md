# API Endpoints Documentation

Complete reference for all API endpoints with request/response formats.

## Base URL
```
http://YOUR_BACKEND_URL/api/v1
```

Set in `EXPO_PUBLIC_API_BASE_URL` environment variable.

---

## 🔐 Authentication Endpoints

### Login
```
POST /auth/login

Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response (200):
{
  "success": true,
  "data": {
    "user": {
      "id": "user123",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "avatar": "https://...",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    },
    "token": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "expiresIn": 3600
  }
}

Service: authService.login(credentials)
Hook: useAuth().login()
```

### Register
```
POST /auth/register

Request:
{
  "email": "newuser@example.com",
  "password": "password123",
  "firstName": "Jane",
  "lastName": "Doe",
  "confirmPassword": "password123"
}

Response (201): Same as login
Service: authService.register(credentials)
Hook: useAuth().register()
```

### Verify Token
```
POST /auth/verify

Headers:
Authorization: Bearer {token}

Response (200):
{
  "success": true,
  "data": true
}

Service: authService.verifyToken()
Hook: useAuth() (automatic on app start)
```

---

## 💰 Transaction Endpoints

### List Transactions
```
GET /transactions?page=1&pageSize=20&category=food&type=expense

Query Parameters:
- page: number (default: 1)
- pageSize: number (default: 20)
- startDate: ISO string (optional)
- endDate: ISO string (optional)
- category: string (optional)
- type: 'income' | 'expense' (optional)
- minAmount: number (optional)
- maxAmount: number (optional)

Response (200):
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "tx123",
        "userId": "user123",
        "type": "expense",
        "category": "food",
        "amount": 25.50,
        "description": "Lunch",
        "date": "2024-01-15T12:00:00Z",
        "attachments": [],
        "createdAt": "2024-01-15T12:00:00Z",
        "updatedAt": "2024-01-15T12:00:00Z"
      }
    ],
    "total": 150,
    "page": 1,
    "pageSize": 20,
    "hasMore": true
  }
}

Service: transactionService.listTransactions(filters, page, pageSize)
Hook: useTransactions()
```

### Get Single Transaction
```
GET /transactions/{id}

Response (200):
{
  "success": true,
  "data": {
    "id": "tx123",
    "userId": "user123",
    ...
  }
}

Service: transactionService.getTransaction(id)
Hook: useTransaction(id)
```

### Create Transaction
```
POST /transactions

Request:
{
  "type": "expense",
  "category": "food",
  "amount": 25.50,
  "description": "Lunch",
  "date": "2024-01-15T12:00:00Z"
}

Response (201):
{
  "success": true,
  "data": { ...transaction }
}

Service: transactionService.createTransaction(dto)
Hook: useTransactions().createTransaction()
```

### Update Transaction
```
PUT /transactions/{id}

Request: (any field optional)
{
  "amount": 30.00,
  "description": "Lunch and coffee"
}

Response (200): Updated transaction
Service: transactionService.updateTransaction(id, dto)
Hook: useTransactions().updateTransaction()
```

### Delete Transaction
```
DELETE /transactions/{id}

Response (204): No content
Service: transactionService.deleteTransaction(id)
Hook: useTransactions().deleteTransaction()
```

### Bulk Import
```
POST /transactions/bulk

Request:
{
  "transactions": [
    { "type": "expense", "category": "food", "amount": 10, ... },
    { "type": "income", "category": "salary", "amount": 5000, ... }
  ]
}

Response (200):
{
  "success": true,
  "data": {
    "imported": 2,
    "failed": 0,
    "errors": {}
  }
}

Service: transactionService.bulkImportTransactions()
Hook: (Part of transaction management)
```

---

## 📊 Dashboard Endpoints

### Get Summary
```
GET /dashboard/summary?startDate=2024-01-01&endDate=2024-01-31

Query Parameters:
- startDate: ISO string (optional)
- endDate: ISO string (optional)

Response (200):
{
  "success": true,
  "data": {
    "totalIncome": 5000,
    "totalExpenses": 1500,
    "currentBalance": 3500,
    "monthlyTrend": [
      { "month": "Jan", "income": 5000, "expenses": 1500, "balance": 3500 }
    ],
    "spendingByCategory": [
      { "category": "food", "amount": 500, "percentage": 33.33, "count": 20 }
    ],
    "recentTransactions": [...],
    "financialHealth": {
      "savingsRate": 70,
      "expenseRatio": 30,
      "incomeToExpenseRatio": 3.33,
      "averageExpense": 75,
      "averageIncome": 1666.67
    }
  }
}

Service: dashboardService.getDashboardSummary()
Hook: useDashboard()
```

---

## 📈 Analytics Endpoints

### Descriptive Statistics
```
GET /analytics/descriptive-stats?category=food&startDate=2024-01-01&endDate=2024-01-31

Response (200):
{
  "success": true,
  "data": {
    "mean": 25.5,
    "median": 22.0,
    "mode": 20.0,
    "variance": 100.5,
    "standardDeviation": 10.02,
    "min": 5.0,
    "max": 100.0,
    "q1": 15.0,
    "q3": 35.0,
    "iqr": 20.0,
    "skewness": 0.45,
    "kurtosis": -0.5
  }
}

Service: analyticsService.getDescriptiveStats()
Hook: useAnalytics() or useDistributionAnalysis()
```

### Distribution Analysis
```
GET /analytics/distribution-analysis

Response (200):
{
  "success": true,
  "data": {
    "metrics": { ...statisticalMetrics },
    "histogram": [
      { "range": "0-10", "count": 5, "percentage": 10 },
      { "range": "10-20", "count": 15, "percentage": 30 }
    ],
    "boxPlotData": {
      "min": 5,
      "q1": 15,
      "median": 22,
      "q3": 35,
      "max": 100,
      "outliers": [200, 250]
    },
    "normalityTest": {
      "isNormal": true,
      "pValue": 0.45
    }
  }
}

Service: analyticsService.getDistributionAnalysis()
Hook: useDistributionAnalysis()
```

### Spending Trends
```
GET /analytics/spending-trends?groupBy=month&startDate=2024-01-01&endDate=2024-12-31

Response (200):
{
  "success": true,
  "data": [
    {
      "period": "Jan",
      "amount": 1500,
      "category": "food",
      "trend": {
        "direction": "up",
        "percentageChange": 5.5,
        "absoluteChange": 75,
        "period": "month"
      }
    }
  ]
}

Service: analyticsService.getSpendingTrends()
Hook: useAnalytics()
```

### Category Analysis
```
GET /analytics/category-analysis

Response (200):
{
  "success": true,
  "data": [
    {
      "category": "food",
      "amount": 500,
      "percentage": 33.33,
      "count": 20
    }
  ]
}

Service: analyticsService.getCategoryAnalysis()
Hook: useAnalytics()
```

### Probability & Risk
```
GET /analytics/probability-risk

Response (200):
{
  "success": true,
  "data": {
    "probability": {
      "type": "normal",
      "parameters": { "mean": 25.5, "stdDev": 10.02 },
      "confidenceLevel": 0.95
    },
    "risk": {
      "overspendingRisk": 0.3,
      "incomeVolatility": 0.1,
      "savingsCapacity": 0.7,
      "riskLevel": "low",
      "recommendations": [
        "Your spending is stable",
        "Increase savings by 5%"
      ]
    }
  }
}

Service: analyticsService.getProbabilityAndRisk()
Hook: useRiskAssessment()
```

### Visualization Data
```
GET /analytics/visualizations/{chartType}
{chartType} = pie | bar | line | scatter | heatmap | radar

Response (200):
{
  "success": true,
  "data": {
    "labels": ["Food", "Transport", "Entertainment"],
    "datasets": [
      {
        "label": "Expenses",
        "data": [500, 200, 150],
        "colors": ["#FF6B6B", "#4ECDC4", "#45B7D1"]
      }
    ]
  }
}

Service: analyticsService.getVisualizationData()
Hook: useVisualizationData()
```

### Time Series
```
GET /analytics/time-series?metric=expense&groupBy=month

Response (200):
{
  "success": true,
  "data": [
    { "timestamp": "2024-01-01", "value": 1500, "label": "Jan" },
    { "timestamp": "2024-02-01", "value": 1600, "label": "Feb" }
  ]
}

Service: analyticsService.getTimeSeries()
Hook: useTimeSeries()
```

---

## 📤 Upload Endpoints

### Preview Excel File
```
POST /uploads/excel/preview

Request (multipart/form-data):
- file: File (Excel file)

Response (200):
{
  "success": true,
  "data": {
    "fileName": "transactions.xlsx",
    "totalRows": 100,
    "columns": ["date", "category", "amount", "description"],
    "sampleData": [
      { "date": "2024-01-01", "category": "food", "amount": 25.50, "description": "Lunch" }
    ],
    "estimatedDuplicates": 5,
    "validationWarnings": [
      { "row": 2, "column": "amount", "message": "Invalid amount format", "severity": "error" }
    ]
  }
}

Service: uploadService.previewExcelFile()
Hook: useUpload().previewFile()
```

### Upload Excel File
```
POST /uploads/excel

Request (multipart/form-data):
- file: File (Excel file)

Response (201):
{
  "success": true,
  "data": {
    "id": "upload123",
    "userId": "user123",
    "fileName": "transactions.xlsx",
    "fileSize": 102400,
    "fileType": "application/vnd.ms-excel",
    "status": "processing",
    "progress": 0,
    "processedRows": 0,
    "totalRows": 100,
    "createdAt": "2024-01-15T12:00:00Z",
    "updatedAt": "2024-01-15T12:00:00Z"
  }
}

Service: uploadService.uploadExcelFile()
Hook: useUpload().uploadFile()
```

### Get Upload Status
```
GET /uploads/{uploadId}/status

Response (200):
{
  "success": true,
  "data": {
    "uploadId": "upload123",
    "status": "completed",
    "progress": 100,
    "processedRows": 100,
    "totalRows": 100
  }
}

Service: uploadService.getUploadStatus()
Hook: useUpload().pollStatus()
```

### Reprocess Upload
```
POST /uploads/{uploadId}/reprocess

Response (200):
{
  "success": true,
  "data": { ...upload }
}

Service: uploadService.reprocessUpload()
Hook: useUpload().reprocessUpload()
```

---

## 🔔 Notification Endpoints

### List Notifications
```
GET /notifications?page=1&pageSize=20

Response (200):
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "notif123",
        "userId": "user123",
        "type": "reminder",
        "title": "Budget Alert",
        "message": "You've spent 80% of your food budget",
        "read": false,
        "actionUrl": "/transactions/food",
        "timestamp": "2024-01-15T12:00:00Z",
        "metadata": { "category": "food", "amount": 400, "budget": 500 }
      }
    ],
    "total": 50,
    "page": 1,
    "pageSize": 20,
    "hasMore": true
  }
}

Service: notificationService.listNotifications()
Hook: useNotifications()
```

### Mark as Read
```
POST /notifications/read/{notificationId}

Response (200):
{
  "success": true,
  "data": { ...notification with read: true }
}

Service: notificationService.markAsRead()
Hook: useNotifications().markAsRead()
```

### Get Preferences
```
GET /notifications/preferences

Response (200):
{
  "success": true,
  "data": {
    "emailNotifications": true,
    "pushNotifications": true,
    "budgetAlerts": true,
    "spendingReminders": true,
    "anomalyAlerts": true
  }
}

Service: notificationService.getPreferences()
Hook: useNotificationPreferences()
```

### Update Preferences
```
PUT /notifications/preferences

Request:
{
  "emailNotifications": false,
  "pushNotifications": true
}

Response (200):
{
  "success": true,
  "data": { ...updatedPreferences }
}

Service: notificationService.updatePreferences()
Hook: useNotificationPreferences().updatePreferences()
```

### Scan New Notifications
```
POST /notifications/scan

Response (200):
{
  "success": true,
  "data": {
    "newCount": 5,
    "unreadCount": 12
  }
}

Service: notificationService.scanNotifications()
Hook: useNotifications().scanNewNotifications()
```

---

## 📁 Categories Endpoint

### List Categories
```
GET /categories

Response (200):
{
  "success": true,
  "data": [
    {
      "id": "salary",
      "name": "Salary",
      "type": "income",
      "icon": "briefcase",
      "color": "#4CAF50",
      "isDefault": true
    },
    {
      "id": "food",
      "name": "Food & Dining",
      "type": "expense",
      "icon": "utensils",
      "color": "#FF6B6B",
      "isDefault": true
    }
  ]
}

Service: (Manual API call or future service)
```

---

## 🔄 Token Refresh (Automatic)

When access token expires:

```
POST /auth/refresh

Request:
{
  "refreshToken": "eyJhbGc..."
}

Response (200):
{
  "success": true,
  "data": {
    "token": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "expiresIn": 3600
  }
}

Handled by: API client interceptor
```

---

## ❌ Error Responses

All errors follow this format:

```
Response (400/401/500/etc):
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Invalid email format",
  "details": {
    "email": "Must be valid email"
  }
}

Handled by: handleApiError() utility
```

---

## 🔐 Authentication Header

All endpoints (except `/auth/login`, `/auth/register`) require:

```
Authorization: Bearer {access_token}
```

Automatically added by API client interceptor.

---

## ⚡ Rate Limiting

- 100 requests per minute per user
- 429 status code if exceeded
- Automatic retry with exponential backoff

---

## 📝 Summary Table

| Method | Endpoint | Service | Hook |
|--------|----------|---------|------|
| POST | /auth/login | authService.login() | useAuth() |
| POST | /auth/register | authService.register() | useAuth() |
| GET | /transactions | transactionService.listTransactions() | useTransactions() |
| POST | /transactions | transactionService.createTransaction() | useTransactions() |
| PUT | /transactions/{id} | transactionService.updateTransaction() | useTransactions() |
| DELETE | /transactions/{id} | transactionService.deleteTransaction() | useTransactions() |
| GET | /dashboard/summary | dashboardService.getDashboardSummary() | useDashboard() |
| GET | /analytics/descriptive-stats | analyticsService.getDescriptiveStats() | useAnalytics() |
| GET | /analytics/distribution-analysis | analyticsService.getDistributionAnalysis() | useDistributionAnalysis() |
| POST | /uploads/excel | uploadService.uploadExcelFile() | useUpload() |
| GET | /notifications | notificationService.listNotifications() | useNotifications() |
| POST | /notifications/read/{id} | notificationService.markAsRead() | useNotifications() |

---

**Last Updated:** 2024-05-19  
**API Version:** v1
