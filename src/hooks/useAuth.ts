import { useEffect } from 'react';
import { useAuthStore } from '@store/useAuthStore';
import { authService } from '@services/api/auth';
import { storageService } from '@services/storage';
import { STORAGE_KEYS, ERROR_MESSAGES } from '.././constants';
import { AppError, formatErrorMessage } from '@utils/errorHandler';
import { logger } from '@utils/logger';

let hasInitializedAuth = false;

export const useAuth = () => {
  const { user, token, isLoading, isAuthenticated, error, setAuth, setLoading, setError, logout, setToken, setInitError, clearInitError } =
    useAuthStore();

  // Initialize auth from storage
  useEffect(() => {
    initializeAuth();
  }, []);

  const clearLocalAuth = async () => {
    await storageService.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    await storageService.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    await storageService.removeItem(STORAGE_KEYS.USER);
    logout();
  };

  const initializeAuth = async (force = false) => {
    if (hasInitializedAuth && !force) {
      return;
    }

    hasInitializedAuth = true;

    try {
      setLoading(true);
      const [savedToken, savedUser, savedRefreshToken] = await Promise.all([
        storageService.getItem(STORAGE_KEYS.AUTH_TOKEN),
        storageService.getItem(STORAGE_KEYS.USER),
        storageService.getItem(STORAGE_KEYS.REFRESH_TOKEN),
      ]);

      if (savedToken && savedUser) {
        // Do not mark the user authenticated until token is verified -
        // this prevents UI flicker between auth and loading states.
        
        // Verify token is still valid
        // Wrap verifyToken with a short timeout so a blocked network doesn't hang the app
        const verifyWithTimeout = async (ms = 5000): Promise<boolean | 'timeout'> => {
          try {
            const res = await Promise.race<any>([
              authService.verifyToken(),
              new Promise<'timeout'>((resolve) => setTimeout(() => resolve('timeout'), ms)),
            ]);

            if (res === 'timeout') return 'timeout';
            return Boolean(res);
          } catch (e) {
            logger.warn('verifyToken failed', e);
            return false;
          }
        };

        const isValid = await verifyWithTimeout();

        if (isValid === 'timeout') {
          setInitError('Unable to reach server. Check network or API host.');
        } else if (!isValid) {
          // token invalid - clear stored auth
          await clearLocalAuth();
        } else {
          // successful verification - mark user as authenticated
          setToken(savedToken, savedRefreshToken || savedToken);
          setAuth({ token: savedToken, refreshToken: savedRefreshToken || savedToken, user: savedUser } as any);
          clearInitError();
        }
      }
    } catch (err) {
      logger.error('Auth initialization failed', err);
      await clearLocalAuth();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authService.login({ email, password });
      await storageService.multiSet({
        [STORAGE_KEYS.AUTH_TOKEN]: response.token,
        [STORAGE_KEYS.REFRESH_TOKEN]: response.refreshToken,
        [STORAGE_KEYS.USER]: response.user,
        [STORAGE_KEYS.LAST_LOGIN]: new Date().toISOString(),
      });
      setAuth(response);
      return response;
    } catch (err) {
      const error = err instanceof AppError ? err : new AppError(ERROR_MESSAGES.GENERIC);
      setError(formatErrorMessage(error));
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (firstName: string, lastName: string, email: string, password: string, confirmPassword: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authService.register({ firstName, lastName, email, password, confirmPassword });
      await storageService.multiSet({
        [STORAGE_KEYS.AUTH_TOKEN]: response.token,
        [STORAGE_KEYS.REFRESH_TOKEN]: response.refreshToken,
        [STORAGE_KEYS.USER]: response.user,
      });
      setAuth(response);
      return response;
    } catch (err) {
      const error = err instanceof AppError ? err : new AppError(ERROR_MESSAGES.GENERIC);
      setError(formatErrorMessage(error));
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      await authService.logout();
    } catch (err) {
      logger.error('Logout error', err);
    } finally {
      await storageService.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      await storageService.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      await storageService.removeItem(STORAGE_KEYS.USER);
      logout();
      setLoading(false);
    }
  };

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    error,
    retryInit: () => initializeAuth(true),
    login,
    register,
    logout: handleLogout,
  };
};
