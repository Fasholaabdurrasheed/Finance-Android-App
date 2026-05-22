import axios from 'axios';
import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_CONFIG, STORAGE_KEYS } from '../../constants';
import { handleApiError, shouldRetryRequest } from '../../utils/errorHandler';
import { logger } from '../../utils/logger';
import { storageService } from '../storage';
import { useAuthStore } from '../../store/useAuthStore';

type ApiRequestConfig = InternalAxiosRequestConfig & {
  _retryCount?: number;
};

const MAX_RETRIES = API_CONFIG.RETRY_ATTEMPTS;

const stripTrailingSlash = (value: string): string => value.replace(/\/+$/, '');

const resolveFinalRequestUrl = (baseURL: string | undefined, requestUrl: string | undefined): string => {
  if (!requestUrl) {
    return stripTrailingSlash(baseURL ?? '');
  }

  if (/^https?:\/\//i.test(requestUrl)) {
    return stripTrailingSlash(requestUrl);
  }

  const normalizedBaseUrl = stripTrailingSlash(baseURL ?? '');
  const normalizedRequestUrl = requestUrl.startsWith('/') ? requestUrl : `/${requestUrl}`;

  return `${normalizedBaseUrl}${normalizedRequestUrl}`;
};

const sanitizeHeaders = (headers: InternalAxiosRequestConfig['headers']): Record<string, unknown> => {
  if (!headers) {
    return {};
  }

  const plainHeaders = typeof (headers as any).toJSON === 'function' ? (headers as any).toJSON() : headers;
  const authorization = plainHeaders.Authorization ?? plainHeaders.authorization;

  return {
    ...plainHeaders,
    Authorization: authorization ? 'Bearer [present]' : undefined,
  };
};

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request Interceptor
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        // Add auth token
        const token = await storageService.getItem(STORAGE_KEYS.AUTH_TOKEN);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        const finalUrl = resolveFinalRequestUrl(config.baseURL ?? API_CONFIG.BASE_URL, config.url);
        logger.logRequest(config.method?.toUpperCase() || 'GET', finalUrl, {
          headers: sanitizeHeaders(config.headers),
          params: config.params,
          data: config.data,
          authHeaderPresent: Boolean(token),
        });
        return config;
      },
      (error) => {
        logger.error('Request setup error', error);
        return Promise.reject(error);
      }
    );

    // Response Interceptor
    this.client.interceptors.response.use(
      (response) => {
        const finalUrl = resolveFinalRequestUrl(response.config.baseURL ?? API_CONFIG.BASE_URL, response.config.url);
        logger.logResponse(
          response.config.method?.toUpperCase() || 'GET',
          finalUrl,
          response.status,
          response.data
        );
        return response;
      },
      async (error: AxiosError) => {
        const appError = handleApiError(error);
        const requestConfig = error.config as ApiRequestConfig | undefined;
        const finalUrl = resolveFinalRequestUrl(requestConfig?.baseURL ?? API_CONFIG.BASE_URL, requestConfig?.url);
        logger.logError(
          error.config?.method?.toUpperCase() || 'GET',
          finalUrl,
          {
            message: appError.message,
            code: appError.code,
            statusCode: appError.statusCode,
          }
        );

        // Handle token expiration
        if (appError.statusCode === 401) {
          useAuthStore.getState().logout();
          await storageService.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          await storageService.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
          // Trigger logout and redirect to login
          // This should be handled in the app navigation logic
        }

        // Retry logic for specific errors
        const currentRetryCount = requestConfig?._retryCount ?? 0;

        if (requestConfig && shouldRetryRequest(appError) && currentRetryCount < MAX_RETRIES) {
          requestConfig._retryCount = currentRetryCount + 1;
          logger.warn(`Retrying request (${requestConfig._retryCount}/${MAX_RETRIES})`, {
            method: requestConfig.method?.toUpperCase() || 'GET',
            url: finalUrl,
          });
          
          await new Promise((resolve) =>
            setTimeout(resolve, API_CONFIG.RETRY_DELAY * requestConfig._retryCount!)
          );
          
          return this.client(requestConfig);
        }

        return Promise.reject(appError);
      }
    );
  }

  get<T = any>(url: string, config?: any) {
    return this.client.get<T>(url, config);
  }

  post<T = any>(url: string, data?: any, config?: any) {
    return this.client.post<T>(url, data, config);
  }

  put<T = any>(url: string, data?: any, config?: any) {
    return this.client.put<T>(url, data, config);
  }

  patch<T = any>(url: string, data?: any, config?: any) {
    return this.client.patch<T>(url, data, config);
  }

  delete<T = any>(url: string, config?: any) {
    return this.client.delete<T>(url, config);
  }

  postForm<T = any>(url: string, data: FormData, config?: any) {
    return this.client.post<T>(url, data, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  postUrlEncoded<T = any>(url: string, data: Record<string, string>, config?: any) {
    const body = new URLSearchParams(data).toString();

    return this.client.post<T>(url, body, {
      ...config,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
    });
  }
}

export const apiClient = new ApiClient();

export default apiClient;
