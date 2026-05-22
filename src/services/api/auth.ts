import { apiClient } from './client';
import { API_ENDPOINTS } from '../../constants';
import type { AuthCredentials, RegisterCredentials, AuthResponse, ApiResponse, FastAPILoginResponse } from '@types';
import { AppError } from '../../utils/errorHandler';
import { logger } from '../../utils/logger';

class AuthService {
  /**
   * Map FastAPI response format to frontend AuthResponse format
   */
  private mapFastAPILoginResponse(data: FastAPILoginResponse): AuthResponse {
    return {
      user: {
        ...data.user,
        id: String(data.user.id),
      },
      token: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
    };
  }

  async login(credentials: AuthCredentials): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<FastAPILoginResponse>(
        API_ENDPOINTS.AUTH.LOGIN,
        credentials
      );
      logger.log('Login response received', {
        hasAccessToken: !!response.data.access_token,
        hasUser: !!response.data.user,
        responseKeys: Object.keys(response.data),
      });
      return this.mapFastAPILoginResponse(response.data);
    } catch (error) {
      if (error instanceof AppError && error.statusCode === 422) {
        logger.warn('Retrying login with form-urlencoded payload for FastAPI compatibility', {
          endpoint: API_ENDPOINTS.AUTH.LOGIN,
          payloadShape: 'username/password',
        });

        const fallbackResponse = await apiClient.postUrlEncoded<FastAPILoginResponse>(
          API_ENDPOINTS.AUTH.LOGIN,
          {
            username: credentials.email,
            password: credentials.password,
          }
        );

        return this.mapFastAPILoginResponse(fallbackResponse.data);
      }

      throw error;
    }
  }

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      API_ENDPOINTS.AUTH.REGISTER,
      credentials
    );
    return response.data.data;
  }

  async logout(): Promise<void> {
    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      API_ENDPOINTS.AUTH.REFRESH,
      { refreshToken }
    );
    return response.data.data;
  }

  async verifyToken(): Promise<boolean> {
    try {
      const response = await apiClient.post(API_ENDPOINTS.AUTH.VERIFY);
      return response.status === 200;
    } catch (error) {
      if (error instanceof AppError && error.statusCode === 404) {
        logger.warn('Auth verify endpoint is not available; skipping startup token verification', {
          endpoint: API_ENDPOINTS.AUTH.VERIFY,
        });
        return true;
      }

      return false;
    }
  }
}

export const authService = new AuthService();

export default authService;
