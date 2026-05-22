import { useState, useEffect, useCallback, useRef } from 'react';
import { AppError } from '@utils/errorHandler';

interface UseFetchOptions {
  skip?: boolean;
  refetchInterval?: number;
  onSuccess?: (data: any) => void;
  onError?: (error: AppError) => void;
}

interface UseFetchState<T> {
  data: T | null;
  isLoading: boolean;
  error: AppError | null;
}

export const useFetch = <T = any,>(
  fetchFn: () => Promise<T>,
  options: UseFetchOptions = {}
): UseFetchState<T> & { refetch: () => Promise<void> } => {
  const { skip = false, refetchInterval, onSuccess, onError } = options;
  const [state, setState] = useState<UseFetchState<T>>({
    data: null,
    isLoading: true,
    error: null,
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  // Keep callback refs updated without triggering fetch
  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);

  const fetch = useCallback(async () => {
    if (skip) return;

    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    abortControllerRef.current = new AbortController();

    try {
      const data = await fetchFn();
      setState({ data, isLoading: false, error: null });
      onSuccessRef.current?.(data);
    } catch (err) {
      const error = err instanceof AppError ? err : new AppError(String(err));
      setState({ data: null, isLoading: false, error });
      onErrorRef.current?.(error);
    }
  }, [fetchFn, skip]);

  useEffect(() => {
    fetch();

    if (refetchInterval) {
      const interval = setInterval(fetch, refetchInterval);
      return () => clearInterval(interval);
    }

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [fetch, refetchInterval]);

  return {
    ...state,
    refetch: fetch,
  };
};
