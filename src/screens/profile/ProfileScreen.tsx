import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@theme';
import { Card, Button, SectionHeader } from '@components/common';
import { useAuth } from '@hooks';
import { useNotificationPreferences } from '@hooks/useNotifications';
import { useAuthStore } from '@store/useAuthStore';
import { formatDateTime } from '@utils/formatters';
import type { AppTabScreenProps } from '@navigation/types';

type ProfileScreenProps = AppTabScreenProps<'Profile'>;

const ProfileScreen = ({ navigation }: ProfileScreenProps) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const { preferences, updatePreferences } = useNotificationPreferences();
  const [localPreferences, setLocalPreferences] = useState<Record<string, boolean>>({
    enable_daily_reminder: true,
    enable_weekly_reminder: true,
    enable_monthly_reminder: true,
    enable_business_alerts: true,
    enable_financial_summary: true,
  });

  useEffect(() => {
    if (!preferences) {
      return;
    }
    setLocalPreferences((prev) => ({
      ...prev,
      enable_daily_reminder: Boolean(preferences.enable_daily_reminder ?? prev.enable_daily_reminder),
      enable_weekly_reminder: Boolean(preferences.enable_weekly_reminder ?? prev.enable_weekly_reminder),
      enable_monthly_reminder: Boolean(preferences.enable_monthly_reminder ?? prev.enable_monthly_reminder),
      enable_business_alerts: Boolean(preferences.enable_business_alerts ?? prev.enable_business_alerts),
      enable_financial_summary: Boolean(preferences.enable_financial_summary ?? prev.enable_financial_summary),
    }));
  }, [preferences]);

  const handleLogout = useCallback(async () => {
    await logout();
  }, [logout]);

  const initials = (user?.username || user?.email || 'U').slice(0, 2).toUpperCase();

  const profileItems = [
    { label: 'Notification settings', description: 'Reminders, summaries, anomaly alerts', icon: 'notifications-outline', action: () => navigation.navigate('Notifications' as never) },
    { label: 'Analytics settings', description: 'Metric focus and time range', icon: 'bar-chart-outline', action: () => navigation.navigate('Analytics' as never) },
    { label: 'Upload center', description: 'Import and reprocess Excel files', icon: 'cloud-upload-outline', action: () => navigation.navigate('Upload' as never) },
  ] as const;

  const togglePreference = useCallback(async (key: string, value: boolean) => {
    const next = { ...localPreferences, [key]: value };
    setLocalPreferences(next);
    await updatePreferences({ [key]: value });
  }, [localPreferences, updatePreferences]);

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top }]} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.firstName || user?.username || user?.email || 'Profile'}</Text>
        <Text style={styles.email}>{user?.email || 'Signed in user'}</Text>
        <Text style={styles.status}>Live financial intelligence workspace</Text>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Account" subtitle="Identity and access" />
        <Card>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>User ID</Text>
            <Text style={styles.infoValue}>{String(user?.id ?? '—')}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Username</Text>
            <Text style={styles.infoValue}>{user?.username || '—'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Last updated</Text>
            <Text style={styles.infoValue}>{formatDateTime(new Date())}</Text>
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Preferences" subtitle="Personalize the app around your workflow" />
        {profileItems.map((item) => (
          <TouchableOpacity key={item.label} onPress={item.action} activeOpacity={0.85}>
            <Card style={styles.preferenceCard}>
              <View style={styles.preferenceRow}>
                <View style={styles.preferenceIcon}>
                  <Ionicons name={item.icon} size={18} color={colors.primary} />
                </View>
                <View style={styles.preferenceText}>
                  <Text style={styles.preferenceTitle}>{item.label}</Text>
                  <Text style={styles.preferenceDescription}>{item.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.gray500} />
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Notification Settings" subtitle="Reminder schedule and intelligence alerts" />
        <Card>
          {[
            ['enable_daily_reminder', 'Daily record reminder'],
            ['enable_weekly_reminder', 'Weekly summary'],
            ['enable_monthly_reminder', 'Monthly summary'],
            ['enable_business_alerts', 'Business alerts'],
            ['enable_financial_summary', 'Financial snapshot alerts'],
          ].map(([key, label]) => (
            <View key={key} style={styles.settingRow}>
              <Text style={styles.settingLabel}>{label}</Text>
              <Switch
                value={Boolean(localPreferences[key])}
                onValueChange={(value) => togglePreference(key, value)}
                trackColor={{ false: colors.gray300, true: colors.primaryLight }}
                thumbColor={Boolean(localPreferences[key]) ? colors.primary : colors.gray400}
              />
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Analytics & Business Settings" subtitle="Chart, currency, and reporting defaults" />
        <Card>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Currency</Text>
            <Text style={styles.infoValue}>USD</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Chart smoothing</Text>
            <Text style={styles.infoValue}>Enabled</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Distribution focus</Text>
            <Text style={styles.infoValue}>Expense heavy-tail risk</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Export format</Text>
            <Text style={styles.infoValue}>CSV + JSON</Text>
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Actions" subtitle="Operational controls" />
        <View style={styles.buttonWrap}>
          <Button title="Export data" onPress={() => navigation.navigate('Analytics' as never)} variant="outline" fullWidth />
          <Button title="Go to upload" onPress={() => navigation.navigate('Upload' as never)} fullWidth />
          <Button title="Logout" onPress={handleLogout} variant="danger" fullWidth />
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  hero: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 999,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    ...typography.h4,
    color: colors.primary,
    fontWeight: '800',
  },
  name: {
    ...typography.h4,
    color: colors.white,
    fontWeight: '800',
  },
  email: {
    ...typography.body2,
    color: colors.white,
    opacity: 0.92,
    marginTop: spacing.xs,
  },
  status: {
    ...typography.caption,
    color: colors.white,
    marginTop: spacing.sm,
    opacity: 0.8,
  },
  section: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  infoLabel: {
    ...typography.body2,
    color: colors.text.secondary,
  },
  infoValue: {
    ...typography.body2,
    color: colors.text.primary,
    fontWeight: '600',
  },
  preferenceCard: {
    marginBottom: spacing.sm,
  },
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  preferenceIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${colors.primary}15`,
  },
  preferenceText: {
    flex: 1,
  },
  preferenceTitle: {
    ...typography.body2,
    color: colors.text.primary,
    fontWeight: '700',
  },
  preferenceDescription: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  buttonWrap: {
    gap: spacing.sm,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  settingLabel: {
    ...typography.body2,
    color: colors.text.primary,
  },
});

export default ProfileScreen;