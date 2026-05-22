import type { ApiError } from '@types';
import { ERROR_MESSAGES } from '.././constants';

export class AppError extends Error {
  code: string;
  statusCode?: number;
  details?: Record<string, any>;

  constructor(message: string, code: string = 'UNKNOWN_ERROR', statusCode?: number, details?: Record<string, any>) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const handleApiError = (error: any): AppError => {
  // Network error
  if (error.code === 'ECONNABORTED') {
    return new AppError(ERROR_MESSAGES.NETWORK_ERROR, 'NETWORK_ERROR');
  }

  if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
    return new AppError(ERROR_MESSAGES.NETWORK_ERROR, 'NETWORK_ERROR');
  }

  // API Error Response
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;

    switch (status) {
      case 400:
        return new AppError(data?.message || 'Invalid request', 'VALIDATION_ERROR', status, data?.details);
      case 401:
        return new AppError(ERROR_MESSAGES.UNAUTHORIZED, 'UNAUTHORIZED', status);
      case 403:
        return new AppError(ERROR_MESSAGES.UNAUTHORIZED, 'FORBIDDEN', status);
      case 404:
        return new AppError('Resource not found', 'NOT_FOUND', status);
      case 409:
        return new AppError(data?.message || 'Conflict', 'CONFLICT', status);
      case 422:
        return new AppError(ERROR_MESSAGES.VALIDATION_ERROR, 'VALIDATION_ERROR', status, data?.errors);
      case 429:
        return new AppError('Too many requests. Please try again later.', 'RATE_LIMIT', status);
      case 500:
        return new AppError(ERROR_MESSAGES.SERVER_ERROR, 'SERVER_ERROR', status);
      case 503:
        return new AppError('Service temporarily unavailable', 'SERVICE_UNAVAILABLE', status);
      default:
        return new AppError(data?.message || ERROR_MESSAGES.GENERIC, 'API_ERROR', status);
    }
  }

  // Request error (network down)
  if (error.request && !error.response) {
    return new AppError(ERROR_MESSAGES.NETWORK_ERROR, 'NETWORK_ERROR');
  }

  // Other errors
  return new AppError(error.message || ERROR_MESSAGES.GENERIC, 'UNKNOWN_ERROR');
};

export const formatErrorMessage = (error: AppError | Error | string): string => {
  if (typeof error === 'string') return error;
  if (error instanceof AppError) return error.message;
  return error.message || ERROR_MESSAGES.GENERIC;
};

export const shouldRetryRequest = (error: AppError): boolean => {
  const retryableCodes = ['NETWORK_ERROR', 'ECONNREFUSED', 'ENOTFOUND', 'RATE_LIMIT'];
  const retryableStatuses = [408, 429, 500, 502, 503, 504];

  return (
    retryableCodes.includes(error.code) ||
    (error.statusCode !== undefined && retryableStatuses.includes(error.statusCode))
  );
};

export const createErrorResponse = (error: AppError | Error | string): ApiError => {
  if (typeof error === 'string') {
    return { code: 'ERROR', message: error };
  }

  if (error instanceof AppError) {
    return {
      code: error.code,
      message: error.message,
      details: error.details,
    };
  }

  return {
    code: 'UNKNOWN_ERROR',
    message: error.message || ERROR_MESSAGES.GENERIC,
  };
};
