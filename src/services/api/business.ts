import { apiClient } from './client';
import { API_ENDPOINTS } from '../../constants';
import type { BusinessMetrics, Anomaly, ApiResponse } from '@types';

class BusinessService {
  async getMetrics(timeRange: string = 'month'): Promise<BusinessMetrics> {
    const response = await apiClient.get<ApiResponse<BusinessMetrics>>(
      API_ENDPOINTS.BUSINESS.METRICS,
      {
        params: { timeRange },
      }
    );
    return response.data.data;
  }

  async getSalesAnalytics(timeRange: string = 'month'): Promise<any> {
    const response = await apiClient.get(API_ENDPOINTS.BUSINESS.SALES, {
      params: { timeRange },
    });
    return response.data.data;
  }

  async getRevenueAnalytics(timeRange: string = 'month'): Promise<any> {
    const response = await apiClient.get(API_ENDPOINTS.BUSINESS.REVENUE, {
      params: { timeRange },
    });
    return response.data.data;
  }

  async getCashflowAnalysis(timeRange: string = 'month'): Promise<any> {
    const response = await apiClient.get(API_ENDPOINTS.BUSINESS.CASHFLOW, {
      params: { timeRange },
    });
    return response.data.data;
  }

  async getAnomalies(timeRange: string = 'month'): Promise<Anomaly[]> {
    const response = await apiClient.get<ApiResponse<Anomaly[]>>(
      API_ENDPOINTS.BUSINESS.ANOMALIES,
      {
        params: { timeRange },
      }
    );
    return response.data.data;
  }

  async markAnomalyAsResolved(anomalyId: string): Promise<Anomaly> {
    const response = await apiClient.put<ApiResponse<Anomaly>>(
      `${API_ENDPOINTS.BUSINESS.ANOMALIES}/${anomalyId}/resolve`
    );
    return response.data.data;
  }
}

export const businessService = new BusinessService();

export default businessService;
