import { create } from 'zustand';
import type { User, AuthResponse } from '@types';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  initError: string | null;

  // Actions
  setUser: (user: User | null) => void;
  setToken: (token: string, refreshToken: string) => void;
  setAuth: (auth: AuthResponse) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setInitError: (error: string | null) => void;
  logout: () => void;
  clearError: () => void;
  clearInitError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  refreshToken: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,
  initError: null,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setToken: (token, refreshToken) => set({ token, refreshToken, isAuthenticated: true }),
  setAuth: (auth) =>
    set({
      user: auth.user,
      token: auth.token,
      refreshToken: auth.refreshToken,
      isAuthenticated: true,
      error: null,
    }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setInitError: (initError) => set({ initError }),
  logout: () =>
    set({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      error: null,
      initError: null,
    }),
  clearError: () => set({ error: null }),
  clearInitError: () => set({ initError: null }),
}));
