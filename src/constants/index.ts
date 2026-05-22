// ============================================
// API CONFIGURATION
// ============================================

const stripTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

const normalizeBaseUrl = (value: string): string => {
  const trimmedValue = stripTrailingSlash(value);

  if (/\/api\/v\d+$/i.test(trimmedValue)) {
    return trimmedValue.replace(/\/api\/v\d+$/i, '');
  }

  if (/\/v\d+$/i.test(trimmedValue)) {
    return trimmedValue.replace(/\/v\d+$/i, '');
  }

  return trimmedValue;
};

const normalizeApiPrefix = (value: string): string => {
  const trimmedValue = `/${value.replace(/^\/+/, '').replace(/\/+$/, '')}`;
  return trimmedValue === '/' ? '/api/v1' : trimmedValue;
};

export const API_CONFIG = {
  BASE_URL: normalizeBaseUrl(
    process.env.EXPO_PUBLIC_API_BASE_URL || 'http://192.168.100.10:8000'
  ),
  PREFIX: normalizeApiPrefix(process.env.EXPO_PUBLIC_API_PREFIX || '/api/v1'),
  TIMEOUT: parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '30000'),
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
  CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
};

const ensureApiPath = (path: string): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const prefix = stripTrailingSlash(API_CONFIG.PREFIX);

  if (normalizedPath.toLowerCase().startsWith(prefix.toLowerCase())) {
    return normalizedPath;
  }

  return `${prefix}${normalizedPath}`;
};

export const buildApiPath = (path: string): string => ensureApiPath(path);

// ============================================
// API ENDPOINTS (v1)
// ============================================

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    REGISTER: buildApiPath('/auth/register'),
    LOGIN: buildApiPath('/auth/login'),
    REFRESH: buildApiPath('/auth/refresh'),
    LOGOUT: buildApiPath('/auth/logout'),
    VERIFY: buildApiPath('/auth/verify'),
  },

  // Transactions
  TRANSACTIONS: {
    LIST: buildApiPath('/transactions'),
    CREATE: buildApiPath('/transactions'),
    DETAIL: (id: string) => buildApiPath(`/transactions/${id}`),
    UPDATE: (id: string) => buildApiPath(`/transactions/${id}`),
    DELETE: (id: string) => buildApiPath(`/transactions/${id}`),
    BULK_IMPORT: buildApiPath('/transactions/bulk'),
  },

  // Dashboard
  DASHBOARD: {
    SUMMARY: buildApiPath('/dashboard/summary'),
  },

  // Uploads
  UPLOADS: {
    PREVIEW: buildApiPath('/uploads/excel/preview'),
    CREATE: buildApiPath('/uploads'),
    LIST: buildApiPath('/uploads'),
    DETAIL: (id: string) => buildApiPath(`/uploads/${id}`),
    DOWNLOAD: (id: string) => buildApiPath(`/uploads/${id}/download`),
    REPROCESS: (id: string) => buildApiPath(`/uploads/${id}/reprocess`),
    STATUS: (id: string) => buildApiPath(`/uploads/${id}/status`),
    UPLOAD_EXCEL: buildApiPath('/uploads/excel'),
  },

  // Analytics
  ANALYTICS: {
    MONTHLY_SUMMARY: buildApiPath('/analytics/monthly-summary'),
    YEARLY_SUMMARY: buildApiPath('/analytics/yearly-summary'),
    CATEGORY_ANALYSIS: buildApiPath('/analytics/category-analysis'),
    SPENDING_TRENDS: buildApiPath('/analytics/spending-trends'),
    DESCRIPTIVE_STATS: buildApiPath('/analytics/descriptive-stats'),
    DESCRIPTIVE_STATS_DETAILED: buildApiPath('/analytics/descriptive-stats-detailed'),
    DISTRIBUTION_ANALYSIS: buildApiPath('/analytics/distribution-analysis'),
    PROBABILITY_RISK: buildApiPath('/analytics/probability-risk'),
    INTERPRETATION: buildApiPath('/analytics/interpretation'),
    RECOMMENDATIONS: buildApiPath('/analytics/recommendations'),
    VISUALIZATIONS: (chartType: string) => buildApiPath(`/analytics/visualizations/${chartType}`),
    TIME_SERIES: buildApiPath('/analytics/time-series'),
  },

  // Notifications
  NOTIFICATIONS: {
    LIST: buildApiPath('/notifications'),
    READ: (id: string) => buildApiPath(`/notifications/read/${id}`),
    PREFERENCES: buildApiPath('/notifications/preferences'),
    SCAN: buildApiPath('/notifications/scan'),
  },

  // Categories (if needed by backend)
  CATEGORIES: buildApiPath('/categories'),
};

// ============================================
// STORAGE KEYS
// ============================================

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
  LAST_LOGIN: 'last_login',
  APP_PREFERENCES: 'app_preferences',
  THEME_MODE: 'theme_mode',
  NOTIFICATIONS: 'notifications',
  TRANSACTIONS_CACHE: 'transactions_cache',
  DASHBOARD_CACHE: 'dashboard_cache',
  ANALYTICS_CACHE: 'analytics_cache',
  UPLOAD_PROGRESS: 'upload_progress',
};

// ============================================
// VALIDATION RULES
// ============================================

export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_REGEX: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
  AMOUNT_REGEX: /^\d+(\.\d{1,2})?$/,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  DESCRIPTION_MAX_LENGTH: 500,
  PHONE_REGEX: /^\+?[1-9]\d{1,14}$/,
};

// ============================================
// TRANSACTION CATEGORIES
// ============================================

export const TRANSACTION_CATEGORIES = {
  INCOME: [
    { id: 'salary', label: 'Salary', icon: 'briefcase' },
    { id: 'freelance', label: 'Freelance', icon: 'computer' },
    { id: 'investment', label: 'Investment', icon: 'trending-up' },
    { id: 'other', label: 'Other', icon: 'plus-circle' },
  ],
  EXPENSE: [
    { id: 'food', label: 'Food & Dining', icon: 'utensils' },
    { id: 'transport', label: 'Transport', icon: 'car' },
    { id: 'entertainment', label: 'Entertainment', icon: 'ticket' },
    { id: 'utilities', label: 'Utilities', icon: 'zap' },
    { id: 'shopping', label: 'Shopping', icon: 'shopping-bag' },
    { id: 'healthcare', label: 'Healthcare', icon: 'activity' },
    { id: 'education', label: 'Education', icon: 'book' },
    { id: 'other', label: 'Other', icon: 'more-horizontal' },
  ],
};

// ============================================
// ERROR MESSAGES
// ============================================

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  UNAUTHORIZED: 'Invalid credentials. Please try again.',
  FORBIDDEN: 'You do not have permission to access this resource.',
  NOT_FOUND: 'Resource not found.',
  CONFLICT: 'This item already exists.',
  RATE_LIMIT: 'Too many requests. Please try again later.',
  GENERIC: 'An error occurred. Please try again.',
  AUTH_REQUIRED: 'Please log in to continue.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  FILE_TOO_LARGE: 'File size exceeds maximum allowed (5MB).',
  INVALID_FILE_TYPE: 'Invalid file type. Please upload an Excel file.',
  UPLOAD_FAILED: 'File upload failed. Please try again.',
};

// ============================================
// SUCCESS MESSAGES
// ============================================

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  REGISTER_SUCCESS: 'Account created successfully!',
  LOGOUT_SUCCESS: 'Logged out successfully.',
  TRANSACTION_CREATED: 'Transaction added successfully.',
  TRANSACTION_UPDATED: 'Transaction updated successfully.',
  TRANSACTION_DELETED: 'Transaction deleted successfully.',
  UPLOAD_SUCCESS: 'File uploaded successfully.',
  NOTIFICATION_READ: 'Notification marked as read.',
};

// ============================================
// UI CONFIGURATION
// ============================================

export const UI_CONFIG = {
  ITEMS_PER_PAGE: 20,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  UPLOAD_TIMEOUT: 120000, // 2 minutes
  NOTIFICATION_DURATION: 3000, // 3 seconds
};

// ============================================
// DATE/TIME FORMATS
// ============================================

export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  DISPLAY_WITH_TIME: 'MMM dd, yyyy HH:mm',
  ISO: "yyyy-MM-dd'T'HH:mm:ss'Z'",
  API: 'yyyy-MM-dd',
  MONTH_YEAR: 'MMM yyyy',
};

// ============================================
// TIME RANGES
// ============================================

export const TIME_RANGES = {
  TODAY: 'today',
  WEEK: 'week',
  MONTH: 'month',
  QUARTER: 'quarter',
  YEAR: 'year',
  ALL_TIME: 'all_time',
  CUSTOM: 'custom',
};

// ============================================
// NOTIFICATION TYPES
// ============================================

export const NOTIFICATION_TYPES = {
  REMINDER: 'reminder',
  ALERT: 'alert',
  ANOMALY: 'anomaly',
  SUMMARY: 'summary',
  ACHIEVEMENT: 'achievement',
};
