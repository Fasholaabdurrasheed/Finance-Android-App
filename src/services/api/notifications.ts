import { apiClient } from './client';
import { API_ENDPOINTS } from '../../constants';
import type { Notification, PaginatedResponse, ApiResponse } from '@types';

const unwrapData = <T>(payload: T | ApiResponse<T>): T => {
  if (payload && typeof payload === 'object' && 'data' in (payload as Record<string, unknown>)) {
    return (payload as ApiResponse<T>).data;
  }
  return payload as T;
};

const normalizeNotification = (item: any): Notification => {
  return {
    id: String(item.id ?? item.notification_id ?? ''),
    userId: String(item.userId ?? item.user_id ?? ''),
    type: item.type ?? item.notification_type ?? 'alert',
    title: item.title ?? item.subject ?? 'Notification',
    message: item.message ?? item.body ?? item.content ?? '',
    read: Boolean(item.read ?? item.is_read),
    actionUrl: item.actionUrl ?? item.action_url,
    timestamp: String(item.timestamp ?? item.createdAt ?? item.created_at ?? new Date().toISOString()),
    metadata: item.metadata,
  };
};

const normalizePaginatedNotifications = (
  raw: any,
  page: number,
  pageSize: number
): PaginatedResponse<Notification> => {
  if (Array.isArray(raw)) {
    const items = raw.map(normalizeNotification);
    return {
      items,
      total: items.length,
      page,
      pageSize,
      hasMore: items.length >= pageSize,
    };
  }

  const rawItems = raw?.items ?? raw?.notifications ?? raw?.data ?? [];
  const items = Array.isArray(rawItems) ? rawItems.map(normalizeNotification) : [];
  const total = Number(raw?.total ?? raw?.count ?? items.length);
  const currentPage = Number(raw?.page ?? page);
  const currentPageSize = Number(raw?.pageSize ?? raw?.page_size ?? pageSize);

  return {
    items,
    total,
    page: currentPage,
    pageSize: currentPageSize,
    hasMore: Boolean(raw?.hasMore ?? raw?.has_more ?? currentPage * currentPageSize < total),
  };
};

/**
 * Notifications Service - Handle notifications and preferences
 * Features:
 * - Fetch notifications with pagination
 * - Mark notifications as read
 * - Manage notification preferences
 * - Scan for new notifications
 */
class NotificationService {
  /**
   * Get all notifications
   * @param page Page number (default: 1)
   * @param pageSize Items per page (default: 20)
   */
  async listNotifications(
    page: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedResponse<Notification>> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.NOTIFICATIONS.LIST,
      {
        params: { page, pageSize },
      }
    );
    const raw = unwrapData<any>(response.data);
    return normalizePaginatedNotifications(raw, page, pageSize);
  }

  /**
   * Mark a notification as read
   * @param notificationId The notification ID
   */
  async markAsRead(notificationId: string): Promise<Notification> {
    const response = await apiClient.post<any>(
      API_ENDPOINTS.NOTIFICATIONS.READ(notificationId)
    );
    const raw = unwrapData<any>(response.data);
    if (raw && (raw.id || raw.notification_id)) {
      return normalizeNotification(raw);
    }
    return normalizeNotification({ id: notificationId, is_read: true, title: 'Notification' });
  }

  /**
   * Mark multiple notifications as read
   * @param notificationIds Array of notification IDs
   */
  async markMultipleAsRead(notificationIds: string[]): Promise<{ marked: number }> {
    const response = await apiClient.post<any>(
      API_ENDPOINTS.NOTIFICATIONS.READ('bulk'),
      { notificationIds }
    );
    const raw = unwrapData<any>(response.data);
    return {
      marked: Number(raw?.marked ?? raw?.updated ?? notificationIds.length),
    };
  }

  /**
   * Get notification preferences
   */
  async getPreferences(): Promise<Record<string, any>> {
    const response = await apiClient.get<any>(
      API_ENDPOINTS.NOTIFICATIONS.PREFERENCES
    );
    return unwrapData<Record<string, any>>(response.data);
  }

  /**
   * Update notification preferences
   */
  async updatePreferences(preferences: Record<string, any>): Promise<Record<string, any>> {
    const response = await apiClient.put<any>(
      API_ENDPOINTS.NOTIFICATIONS.PREFERENCES,
      preferences
    );
    return unwrapData<Record<string, any>>(response.data);
  }

  /**
   * Scan for new notifications
   */
  async scanNotifications(): Promise<{ newCount: number; unreadCount: number }> {
    const response = await apiClient.post<any>(API_ENDPOINTS.NOTIFICATIONS.SCAN);
    const raw = unwrapData<any>(response.data);
    return {
      newCount: Number(raw?.newCount ?? raw?.new_count ?? 0),
      unreadCount: Number(raw?.unreadCount ?? raw?.unread_count ?? 0),
    };
  }
}

export const notificationService = new NotificationService();

export default notificationService;
