import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@theme';
import { Card, LoadingSpinner, NetworkError, SectionHeader } from '@components/common';
import { useNotifications } from '../../hooks/useNotifications';
import { useNotificationPreferences } from '../../hooks/useNotifications';
import { formatDateTime } from '@utils/formatters';
import type { AppTabScreenProps } from '@navigation/types';

type NotificationsScreenProps = AppTabScreenProps<'Notifications'>;

const defaultPreferenceState = {
  dailyTrackingReminders: true,
  weeklySummary: true,
  monthlySummary: true,
  anomalyAlerts: true,
  pushEnabled: true,
};

const NotificationCenterScreen = ({}: NotificationsScreenProps) => {
  const insets = useSafeAreaInsets();
  const { notifications, total, unreadCount, isLoading, error, markAsRead, markMultipleAsRead, refetch } = useNotifications();
  const { preferences, updatePreferences } = useNotificationPreferences();
  const [draftPreferences, setDraftPreferences] = useState(defaultPreferenceState);

  useEffect(() => {
    if (preferences) {
      setDraftPreferences((prev) => ({
        ...prev,
        dailyTrackingReminders: Boolean(preferences.dailyTrackingReminders ?? prev.dailyTrackingReminders),
        weeklySummary: Boolean(preferences.weeklySummary ?? prev.weeklySummary),
        monthlySummary: Boolean(preferences.monthlySummary ?? prev.monthlySummary),
        anomalyAlerts: Boolean(preferences.anomalyAlerts ?? prev.anomalyAlerts),
        pushEnabled: Boolean(preferences.pushEnabled ?? prev.pushEnabled),
      }));
    }
  }, [preferences]);

  const unreadIds = useMemo(() => notifications.filter((notification) => !notification.read).map((notification) => notification.id), [notifications]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleMarkAllRead = useCallback(async () => {
    if (unreadIds.length === 0) {
      return;
    }

    await markMultipleAsRead(unreadIds);
    await refetch();
  }, [markMultipleAsRead, refetch, unreadIds]);

  const handleTogglePreference = useCallback(async (key: keyof typeof defaultPreferenceState, value: boolean) => {
    const nextPreferences = { ...draftPreferences, [key]: value };
    setDraftPreferences(nextPreferences);
    await updatePreferences(nextPreferences);
  }, [draftPreferences, updatePreferences]);

  if (isLoading && notifications.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <LoadingSpinner />
      </View>
    );
  }

  if (error && notifications.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <NetworkError message={error.message} onRetry={handleRefresh} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Notifications</Text>
        <Text style={styles.heroSubtitle}>Track alerts, reminders, summaries, and anomaly warnings from one place.</Text>
        <View style={styles.heroStats}>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Unread</Text>
            <Text style={styles.statValue}>{unreadCount}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statLabel}>Loaded</Text>
            <Text style={styles.statValue}>{total}</Text>
          </Card>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Preferences" subtitle="Choose how the finance assistant reaches you" />
        <Card>
          {(
            [
              ['dailyTrackingReminders', 'Daily tracking reminders'],
              ['weeklySummary', 'Weekly summary'],
              ['monthlySummary', 'Monthly summary'],
              ['anomalyAlerts', 'Anomaly alerts'],
              ['pushEnabled', 'Push notifications'],
            ] as const
          ).map(([key, label], index) => (
            <View key={key} style={[styles.preferenceRow, index < 4 && styles.preferenceRowBorder]}>
              <View style={styles.preferenceTextWrap}>
                <Text style={styles.preferenceLabel}>{label}</Text>
                <Text style={styles.preferenceSubtitle}>{getPreferenceDescription(key)}</Text>
              </View>
              <Switch
                value={draftPreferences[key]}
                onValueChange={(value) => handleTogglePreference(key, value)}
                trackColor={{ false: colors.gray300, true: colors.primaryLight }}
                thumbColor={draftPreferences[key] ? colors.primary : colors.gray400}
              />
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Inbox" subtitle="Unread items are highlighted and actionable" actionLabel={unreadIds.length > 0 ? 'Mark all read' : undefined} onAction={unreadIds.length > 0 ? handleMarkAllRead : undefined} />
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />}
          contentContainerStyle={notifications.length === 0 ? styles.emptyContainer : undefined}
          renderItem={({ item }) => (
            <Card style={item.read ? styles.notificationCard : styles.notificationCardUnread}>
              <View style={styles.notificationTopRow}>
                <View style={[styles.typeBadge, { backgroundColor: getTypeTint(item.type) }]}>
                  <Text style={styles.typeBadgeText}>{item.type}</Text>
                </View>
                <TouchableOpacity onPress={() => markAsRead(item.id)} disabled={item.read}>
                  <Ionicons name={item.read ? 'checkmark-done' : 'ellipse-outline'} size={18} color={item.read ? colors.success : colors.primary} />
                </TouchableOpacity>
              </View>
              <Text style={styles.notificationTitle}>{item.title}</Text>
              <Text style={styles.notificationMessage}>{item.message}</Text>
              <View style={styles.notificationFooter}>
                <Text style={styles.notificationTime}>{formatDateTime(item.timestamp)}</Text>
                {item.actionUrl ? <Text style={styles.notificationAction}>Action available</Text> : null}
              </View>
            </Card>
          )}
          ListEmptyComponent={
            <Card style={styles.emptyStateCard}>
              <Text style={styles.emptyTitle}>No notifications yet</Text>
              <Text style={styles.emptySubtitle}>Your reminder and anomaly alerts will appear here.</Text>
            </Card>
          }
        />
      </View>
    </View>
  );
};

const getPreferenceDescription = (key: keyof typeof defaultPreferenceState): string => {
  switch (key) {
    case 'dailyTrackingReminders':
      return 'Prompt you to log and review daily activity.';
    case 'weeklySummary':
      return 'Send a weekly performance digest.';
    case 'monthlySummary':
      return 'Summarize month-end trends and risk signals.';
    case 'anomalyAlerts':
      return 'Highlight unexpected spending or income changes.';
    case 'pushEnabled':
      return 'Allow immediate delivery of important alerts.';
    default:
      return '';
  }
};

const getTypeTint = (type: string): string => {
  switch (type) {
    case 'anomaly':
      return `${colors.error}18`;
    case 'summary':
      return `${colors.chart.blue}18`;
    case 'achievement':
      return `${colors.success}18`;
    case 'alert':
      return `${colors.warning}18`;
    default:
      return `${colors.primary}18`;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  hero: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  heroTitle: {
    ...typography.h3,
    color: colors.text.primary,
    fontWeight: '800',
  },
  heroSubtitle: {
    ...typography.body2,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    lineHeight: 22,
  },
  heroStats: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  statCard: {
    flex: 1,
    marginVertical: 0,
  },
  statLabel: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  statValue: {
    ...typography.h4,
    color: colors.text.primary,
    fontWeight: '800',
  },
  section: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
  },
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  preferenceRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  preferenceTextWrap: {
    flex: 1,
    paddingRight: spacing.md,
  },
  preferenceLabel: {
    ...typography.body2,
    color: colors.text.primary,
    fontWeight: '600',
  },
  preferenceSubtitle: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  notificationCard: {
    marginTop: spacing.sm,
  },
  notificationCardUnread: {
    borderWidth: 1,
    borderColor: colors.primaryLight,
  },
  notificationTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  typeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.round,
  },
  typeBadgeText: {
    ...typography.caption,
    textTransform: 'capitalize',
    color: colors.text.primary,
    fontWeight: '700',
  },
  notificationTitle: {
    ...typography.h6,
    color: colors.text.primary,
  },
  notificationMessage: {
    ...typography.body2,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    lineHeight: 22,
  },
  notificationFooter: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  notificationTime: {
    ...typography.caption,
    color: colors.gray500,
  },
  notificationAction: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  emptyStateCard: {
    marginTop: spacing.md,
  },
  emptyTitle: {
    ...typography.h6,
    color: colors.text.primary,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.body2,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});

export default NotificationCenterScreen;