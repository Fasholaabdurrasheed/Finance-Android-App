import React, { useCallback, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatCard } from '@components/analytics';
import { LineChart, PieChart } from '@components/charts';
import { Card, NetworkError, SkeletonLoaderGroup, SectionHeader, ActionCard, MetricCard } from '@components/common';
import { colors, spacing, typography, borderRadius } from '@theme';
import { useDashboard } from '@hooks/useDashboard';
import { useUploads } from '@hooks/useUploads';
import { useAuthStore } from '@store/useAuthStore';
import { formatCurrency, formatPercentage } from '@utils/formatters';
import { logger } from '@utils/logger';
import type { AppTabScreenProps } from '@navigation/types';

type DashboardScreenProps = AppTabScreenProps<'Dashboard'>;

const DashboardIntelligenceScreen = ({ navigation }: DashboardScreenProps) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();

  const {
    summary,
    totalIncome,
    totalExpenses,
    currentBalance,
    monthlyTrend,
    spendingByCategory,
    recentTransactions,
    financialHealth,
    isLoading,
    error,
    refetch,
  } = useDashboard();
  const { uploads } = useUploads(1, 5);

  const firstName = useMemo(() => user?.firstName || user?.username || user?.email?.split('@')[0] || 'there', [user]);
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const handleRefresh = useCallback(() => {
    logger.log('Refreshing dashboard');
    refetch();
  }, [refetch]);

  const trendChartData = monthlyTrend.map((item) => ({ x: item.month, y: item.balance }));
  const categoryChartData = spendingByCategory.slice(0, 6).map((item) => ({ x: item.category, y: item.amount }));

  const anomalyHighlights = useMemo(() => {
    const insights: string[] = [];

    if (totalIncome > 0 && totalExpenses > totalIncome) {
      insights.push('Expenses currently exceed income. Reduce discretionary spend and review recurring outflows.');
    }

    if (spendingByCategory[0] && spendingByCategory[0].percentage > 35) {
      insights.push(`${spendingByCategory[0].category} is absorbing ${spendingByCategory[0].percentage.toFixed(1)}% of total spend.`);
    }

    if ((financialHealth?.expenseRatio ?? 0) > 80) {
      insights.push('Expense ratio is elevated. The current profile is sensitive to even small shocks.');
    }

    if (insights.length === 0) {
      insights.push('No major anomalies detected in the current snapshot.');
    }

    return insights;
  }, [financialHealth?.expenseRatio, spendingByCategory, totalExpenses, totalIncome]);

  const quickActions = [
    { title: 'Upload Excel', description: 'Import new transactions', icon: <Ionicons name="cloud-upload-outline" size={22} color={colors.primary} />, onPress: () => navigation.navigate('Upload'), color: colors.primary },
    { title: 'Analytics', description: 'Open statistical insights', icon: <Ionicons name="analytics-outline" size={22} color={colors.chart.blue} />, onPress: () => navigation.navigate('Analytics'), color: colors.chart.blue },
    { title: 'Transactions', description: 'Review transaction log', icon: <Ionicons name="swap-vertical-outline" size={22} color={colors.success} />, onPress: () => navigation.navigate('Transactions'), color: colors.success },
    { title: 'Notifications', description: 'View reminders and alerts', icon: <Ionicons name="notifications-outline" size={22} color={colors.warning} />, onPress: () => navigation.navigate('Notifications'), color: colors.warning },
  ];

  if (isLoading && !summary) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <SkeletonLoaderGroup count={5} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <NetworkError message={error.message} onRetry={handleRefresh} />
      </View>
    );
  }

  if (!summary) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.noDataText}>Unable to load dashboard data</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />}
      scrollIndicatorInsets={{ right: 1 }}
    >
      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>Financial intelligence</Text>
        <Text style={styles.heroTitle}>{greeting}, {firstName}</Text>
        <Text style={styles.heroSubtitle}>Your cashflow, risk, and performance signals are updated from live activity.</Text>
        <View style={styles.heroActions}>
          <TouchableOpacity style={styles.heroButton} onPress={() => navigation.navigate('Upload')}>
            <Ionicons name="cloud-upload-outline" size={16} color={colors.white} />
            <Text style={styles.heroButtonText}>Import Excel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.heroButton, styles.heroButtonSecondary]} onPress={() => navigation.navigate('Analytics')}>
            <Ionicons name="bar-chart-outline" size={16} color={colors.primary} />
            <Text style={[styles.heroButtonText, styles.heroButtonSecondaryText]}>Open analytics</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.sectionWrap}>
        <SectionHeader title="Financial overview" subtitle="Live metrics from the dashboard API" />
        <View style={styles.statsGrid}>
          <StatCard label="Total Income" value={totalIncome} icon="trending-up" color={colors.success} format="currency" />
          <StatCard label="Total Expenses" value={totalExpenses} icon="trending-down" color={colors.error} format="currency" />
          <StatCard label="Current Balance" value={currentBalance} icon="wallet" color={colors.primary} format="currency" />
        </View>
      </View>

      {financialHealth ? (
        <View style={styles.sectionWrap}>
          <SectionHeader title="Financial health" subtitle="Probability and resilience indicators" />
          <Card style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>Overall status</Text>
                <Text style={styles.cardSubtitle}>Score {financialHealth.score ?? 0}/100</Text>
              </View>
              <View style={[styles.healthBadge, { backgroundColor: getHealthColor(financialHealth.rating) }]}>
                <Text style={styles.healthBadgeText}>{financialHealth.rating.toUpperCase()}</Text>
              </View>
            </View>
            <View style={styles.healthMetrics}>
              <MetricCard label="Savings rate" value={formatPercentage(financialHealth.savingsRate ?? 0)} detail="Current buffer vs income" accentColor={colors.success} />
              <MetricCard label="Expense ratio" value={formatPercentage(financialHealth.expenseRatio ?? 0)} detail="Cash outflow intensity" accentColor={colors.chart.orange} />
              <MetricCard label="In/Exp ratio" value={(financialHealth.incomeToExpenseRatio ?? 0).toFixed(2)} detail="Higher is healthier" accentColor={colors.chart.blue} />
            </View>
            <Text style={styles.healthInsight}>{currentBalance >= 0 ? 'Your balance trajectory is stable. Maintain the current pace and watch category concentration.' : 'The current pattern suggests excess spend pressure. Tighten recurring expenses and revisit high concentration categories.'}</Text>
          </Card>
        </View>
      ) : null}

      <View style={styles.sectionWrap}>
        <SectionHeader title="Quick actions" subtitle="Move from insight to action" />
        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <ActionCard key={action.title} title={action.title} description={action.description} icon={action.icon} onPress={action.onPress} accentColor={action.color} />
          ))}
        </View>
      </View>

      {trendChartData.length > 0 ? (
        <View style={styles.sectionWrap}>
          <SectionHeader title="Balance trend" subtitle="Monthly movement of net position" actionLabel="Analytics" onAction={() => navigation.navigate('Analytics')} />
          <Card style={styles.card}>
            <LineChart data={trendChartData} color={colors.primary} height={250} />
          </Card>
        </View>
      ) : null}

      {categoryChartData.length > 0 ? (
        <View style={styles.sectionWrap}>
          <SectionHeader title="Category mix" subtitle="Where the money is concentrated" />
          <Card style={styles.card}>
            <PieChart data={categoryChartData} height={260} />
          </Card>
        </View>
      ) : null}

      <View style={styles.sectionWrap}>
        <SectionHeader title="Smart insights" subtitle="Anomaly highlights from the current snapshot" />
        <Card style={styles.card}>
          {anomalyHighlights.map((insight, index) => (
            <View key={index} style={styles.insightRow}>
              <View style={styles.insightDot} />
              <Text style={styles.healthInsight}>{insight}</Text>
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.sectionWrap}>
        <SectionHeader title="Recommendation cues" subtitle="Actionable next steps from current signals" />
        <Card style={styles.card}>
          <View style={styles.insightRow}>
            <View style={styles.insightDot} />
            <Text style={styles.healthInsight}>If category concentration exceeds 30%, split that budget into sub-categories to improve variance control.</Text>
          </View>
          <View style={styles.insightRow}>
            <View style={styles.insightDot} />
            <Text style={styles.healthInsight}>Run weekly distribution analysis when expense ratio is rising to catch early heavy-tail behavior.</Text>
          </View>
          <View style={styles.insightRow}>
            <View style={styles.insightDot} />
            <Text style={styles.healthInsight}>Use spreadsheet bulk entry for daily records to improve trend reliability and anomaly detection power.</Text>
          </View>
        </Card>
      </View>

      <View style={styles.sectionWrap}>
        <SectionHeader title="Recent uploads" subtitle="Ingestion pipeline and synchronization status" actionLabel="Upload" onAction={() => navigation.navigate('Upload')} />
        <Card style={styles.card}>
          {uploads.slice(0, 4).map((item) => (
            <View key={item.id} style={styles.transactionRow}>
              <View style={styles.transactionLeft}>
                <View style={[styles.transactionIcon, { backgroundColor: `${colors.primary}20` }]}>
                  <Text style={styles.transactionIconText}>⤓</Text>
                </View>
                <View>
                  <Text style={styles.transactionCategory}>{item.fileName}</Text>
                  <Text style={styles.transactionDescription}>{item.processedRows}/{item.totalRows} rows processed</Text>
                </View>
              </View>
              <Text style={styles.transactionAmount}>{item.status}</Text>
            </View>
          ))}
          {uploads.length === 0 ? <Text style={styles.healthInsight}>No uploads yet. Import CSV/Excel to activate advanced analytics.</Text> : null}
        </Card>
      </View>

      <View style={styles.sectionWrapLast}>
        <SectionHeader title="Recent transactions" subtitle="Most recent cashflow events" actionLabel="View all" onAction={() => navigation.navigate('Transactions')} />
        <Card style={styles.card}>
          {recentTransactions.slice(0, 5).map((transaction) => (
            <View key={transaction.id} style={styles.transactionRow}>
              <View style={styles.transactionLeft}>
                <View style={[styles.transactionIcon, { backgroundColor: transaction.type === 'income' ? `${colors.success}20` : `${colors.error}20` }]}>
                  <Text style={styles.transactionIconText}>{transaction.type === 'income' ? '↓' : '↑'}</Text>
                </View>
                <View>
                  <Text style={styles.transactionCategory}>{transaction.category}</Text>
                  <Text style={styles.transactionDescription}>{transaction.description}</Text>
                </View>
              </View>
              <Text style={[styles.transactionAmount, { color: transaction.type === 'income' ? colors.success : colors.text.primary }]}>
                {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
              </Text>
            </View>
          ))}
        </Card>
      </View>
    </ScrollView>
  );
};

const getHealthColor = (rating: string): string => {
  switch (rating) {
    case 'excellent':
      return colors.success;
    case 'good':
      return colors.chart.blue;
    case 'fair':
      return colors.warning;
    case 'poor':
      return colors.error;
    default:
      return colors.gray400;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  hero: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary,
  },
  heroEyebrow: {
    ...typography.overline,
    color: colors.white,
    opacity: 0.8,
  },
  heroTitle: {
    ...typography.h3,
    color: colors.white,
    marginTop: spacing.xs,
    fontWeight: '800',
  },
  heroSubtitle: {
    ...typography.body2,
    color: colors.white,
    opacity: 0.9,
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  heroActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    flexWrap: 'wrap',
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primaryDark,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
  },
  heroButtonSecondary: {
    backgroundColor: colors.white,
  },
  heroButtonText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
  },
  heroButtonSecondaryText: {
    color: colors.primary,
  },
  sectionWrap: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
  },
  sectionWrapLast: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  statsGrid: {
    gap: spacing.sm,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  card: {
    marginTop: 0,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardTitle: {
    ...typography.h5,
    color: colors.text.primary,
    fontWeight: '600',
  },
  cardSubtitle: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  healthBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 4,
  },
  healthBadgeText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
  },
  healthMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  healthInsight: {
    ...typography.body2,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  insightDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  transactionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transactionIconText: {
    ...typography.body2,
    color: colors.text.primary,
    fontWeight: '700',
  },
  transactionCategory: {
    ...typography.body2,
    color: colors.text.primary,
    fontWeight: '600',
  },
  transactionDescription: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: 2,
  },
  transactionAmount: {
    ...typography.body2,
    fontWeight: '700',
  },
  noDataText: {
    ...typography.body2,
    color: colors.text.secondary,
    textAlign: 'center',
    padding: spacing.lg,
  },
});

export default DashboardIntelligenceScreen;