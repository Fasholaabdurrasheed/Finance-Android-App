import { useCallback, useState, useEffect } from 'react';
import { useFetch } from './useFetch';
import { notificationService } from '@services/api/notifications';
import type { Notification } from '@types';
import { AppError } from '@utils/errorHandler';

/**
 * Hook for managing notifications
 * Provides notifications list, marking as read, and preferences management
 */
export const useNotifications = (page: number = 1, pageSize: number = 20) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [total, setTotal] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
      const result = await notificationService.listNotifications(page, pageSize);
      setNotifications(result.items);
      setTotal(result.total);
      return result;
    }, [page, pageSize]);

  const { data, isLoading, error, refetch } = useFetch(fetchNotifications);

  // Calculate unread count
  useEffect(() => {
    const count = notifications.filter((n) => !n.read).length;
    setUnreadCount(count);
  }, [notifications]);

  const markAsRead = useCallback(async (notificationId: string) => {
    await notificationService.markAsRead(notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  }, []);

  const markMultipleAsRead = useCallback(async (ids: string[]) => {
    await notificationService.markMultipleAsRead(ids);
    setNotifications((prev) =>
      prev.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n))
    );
  }, []);

  const scanNewNotifications = useCallback(async () => {
    const result = await notificationService.scanNotifications();
    if (result.newCount > 0) {
      await refetch();
    }
    return result;
  }, [refetch]);

  return {
    notifications,
    total,
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markMultipleAsRead,
    scanNewNotifications,
    refetch,
  };
};

/**
 * Hook for notification preferences
 */
export const useNotificationPreferences = () => {
  const fetchPreferences = useCallback(() => notificationService.getPreferences(), []);

  const { data: preferences, isLoading, error, refetch } = useFetch(fetchPreferences);

  const updatePreferences = useCallback(
    async (newPreferences: Record<string, any>) => {
      await notificationService.updatePreferences(newPreferences);
      await refetch();
    },
    [refetch]
  );

  return {
    preferences,
    isLoading,
    error,
    updatePreferences,
  };
};
