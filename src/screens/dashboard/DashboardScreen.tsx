import React, { useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatCard } from '@components/analytics';
import { LineChart } from '@components/charts';
import { LoadingSpinner, SkeletonLoaderGroup, Card, NetworkError } from '@components/common';
import { colors, spacing, typography } from '@theme';
import { useDashboard } from '@hooks/useDashboard';
import { formatCurrency, formatDate } from '@utils/formatters';
import { logger } from '@utils/logger';

/**
 * DashboardScreen - Production-grade dashboard with API integration
 * 
 * Features:
 * - Real-time financial summary from API
 * - Monthly trends with chart visualization
 * - Recent transactions display
 * - Financial health scoring
 * - Pull-to-refresh functionality
 * - Error handling with retry
 * - Loading states with skeleton loaders
 */
const DashboardScreen = () => {
  const insets = useSafeAreaInsets();
  
  // Fetch dashboard data using custom hook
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

  // Handle refresh
  const handleRefresh = useCallback(() => {
    logger.log('Refreshing dashboard');
    refetch();
  }, [refetch]);

  // Loading state
  if (isLoading && !summary) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <SkeletonLoaderGroup count={5} />
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <NetworkError
          message={error.message}
          onRetry={handleRefresh}
        />
      </View>
    );
  }

  // No data state
  if (!summary) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.noDataText}>Unable to load dashboard data</Text>
      </View>
    );
  }

  // Transform trend data for chart
  const trendChartData = monthlyTrend.map((item) => ({
    x: item.month,
    y: item.balance,
  }));

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />}
      scrollIndicatorInsets={{ right: 1 }}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Financial Overview</Text>
      </View>

      {/* Key Metrics Grid */}
      <View style={styles.statsGrid}>
        <StatCard
          label="Total Income"
          value={totalIncome}
          icon="trending-up"
          color={colors.success}
          format="currency"
        />
        <StatCard
          label="Total Expenses"
          value={totalExpenses}
          icon="trending-down"
          color={colors.error}
          format="currency"
        />
        <StatCard
          label="Current Balance"
          value={currentBalance}
          icon="wallet"
          color={colors.primary}
          format="currency"
        />
      </View>

      {/* Financial Health Card */}
      {financialHealth && (
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Financial Health</Text>
            <View style={[
              styles.healthBadge,
              { backgroundColor: getHealthColor(financialHealth.rating) }
            ]}>
              <Text style={styles.healthBadgeText}>{financialHealth.rating.toUpperCase()}</Text>
            </View>
          </View>
          <Text style={styles.healthInsight}>Maintain your spending habits to improve financial health.</Text>
        </Card>
      )}

      {/* Monthly Trend Chart */}
      {trendChartData.length > 0 && (
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Monthly Balance Trend</Text>
          <LineChart 
            data={trendChartData} 
            color={colors.primary} 
            height={250} 
          />
        </Card>
      )}

      {/* Spending by Category */}
      {spendingByCategory.length > 0 && (
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Spending by Category</Text>
          {spendingByCategory.slice(0, 5).map((category, index) => (
            <View key={index} style={styles.categoryItem}>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{category.category}</Text>
                <Text style={styles.categoryPercent}>{category.percentage.toFixed(1)}%</Text>
              </View>
              <View style={styles.categoryBar}>
                <View
                  style={[
                    styles.categoryFill,
                    { 
                      width: `${category.percentage}%`,
                      backgroundColor: getCategoryColor(index)
                    }
                  ]}
                />
              </View>
              <Text style={styles.categoryAmount}>{formatCurrency(category.amount)}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* Recent Transactions */}
      {recentTransactions.length > 0 && (
        <Card style={[styles.card, { marginBottom: spacing.xl }]}>
          <Text style={styles.cardTitle}>Recent Transactions</Text>
          {recentTransactions.slice(0, 5).map((transaction) => (
            <View key={transaction.id} style={styles.transactionRow}>
              <View style={styles.transactionLeft}>
                <View style={[
                  styles.transactionIcon,
                  { backgroundColor: transaction.type === 'income' ? colors.success + '20' : colors.error + '20' }
                ]}>
                  <Text style={styles.transactionIconText}>
                    {transaction.type === 'income' ? '↓' : '↑'}
                  </Text>
                </View>
                <View>
                  <Text style={styles.transactionCategory}>{transaction.category}</Text>
                  <Text style={styles.transactionDescription}>{transaction.description}</Text>
                </View>
              </View>
              <Text style={[
                styles.transactionAmount,
                { color: transaction.type === 'income' ? colors.success : colors.text.primary }
              ]}>
                {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
              </Text>
            </View>
          ))}
        </Card>
      )}

      {recentTransactions.length === 0 && (
        <Card style={styles.card}>
          <Text style={styles.noDataText}>No transactions yet. Start by adding your first transaction!</Text>
        </Card>
      )}
    </ScrollView>
  );
};

/**
 * Helper function to get color based on health rating
 */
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

/**
 * Helper function to get colors for category bars
 */
const getCategoryColor = (index: number): string => {
  const categoryColors = [
    colors.primary,
    colors.success,
    colors.error,
    colors.warning,
    colors.chart.blue,
  ];
  return categoryColors[index % categoryColors.length];
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  title: {
    ...typography.h3,
    color: colors.text.primary,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  statsGrid: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  card: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.md,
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
  healthInsight: {
    ...typography.body2,
    color: colors.text.secondary,
  },
  categoryItem: {
    marginBottom: spacing.md,
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  categoryName: {
    ...typography.body2,
    color: colors.text.primary,
    fontWeight: '500',
  },
  categoryPercent: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  categoryBar: {
    height: 6,
    backgroundColor: colors.divider,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  categoryFill: {
    height: '100%',
    borderRadius: 3,
  },
  categoryAmount: {
    ...typography.caption,
    color: colors.text.secondary,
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
    flex: 1,
    marginRight: spacing.md,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  transactionIconText: {
    ...typography.h6,
    color: colors.text.primary,
    fontWeight: '700',
  },
  transactionCategory: {
    ...typography.body2,
    color: colors.text.primary,
    fontWeight: '500',
  },
  transactionDescription: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  transactionAmount: {
    ...typography.h6,
    fontWeight: '700',
  },
  noDataText: {
    ...typography.body2,
    color: colors.text.secondary,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
});

export default DashboardScreen;
