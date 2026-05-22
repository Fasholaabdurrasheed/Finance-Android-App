import { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, typography, borderRadius } from '../../theme';
import { Card, SectionHeader, NetworkError } from '../../components/common';
import { BarChart, LineChart, PieChart } from '../../components/charts';
import { useAnalytics, useDistributionAnalysis, useRiskAssessment, useTimeSeries } from '../../hooks';
import { useAnalyticsStore } from '../../store/useAnalyticsStore';
import { formatPercentage, formatShortNumber } from '../../utils/formatters';
import { startOfMonth, endOfMonth, subMonths, startOfWeek, endOfWeek, startOfYear, endOfYear } from 'date-fns';
import type { AppTabScreenProps } from '../../navigation/types';
import type { CategoryBreakdown, HistogramBin, SpendingTrend, TimeSeriesData } from '../../types';

type AnalyticsScreenProps = AppTabScreenProps<'Analytics'>;

const AnalyticsIntelligenceScreen = ({}: AnalyticsScreenProps) => {
  const insets = useSafeAreaInsets();
  const { selectedMetric, selectedTimeRange, setSelectedMetric, setSelectedTimeRange } = useAnalyticsStore();
  const [referenceDate] = useState(new Date());

  const { startDate, endDate } = useMemo(() => {
    switch (selectedTimeRange) {
      case 'week':
        return { startDate: startOfWeek(referenceDate), endDate: endOfWeek(referenceDate) };
      case 'year':
        return { startDate: startOfYear(referenceDate), endDate: endOfYear(referenceDate) };
      case 'quarter': {
        const quarterMonthOffset = referenceDate.getMonth() % 3;
        const start = subMonths(referenceDate, quarterMonthOffset);
        return { startDate: startOfMonth(start), endDate: endOfMonth(referenceDate) };
      }
      case 'month':
      default:
        return { startDate: startOfMonth(referenceDate), endDate: endOfMonth(referenceDate) };
    }
  }, [referenceDate, selectedTimeRange]);

  const { descriptiveStats, spendingTrends, categoryAnalysis, interpretation, recommendations } = useAnalytics(startDate.toISOString(), endDate.toISOString());
  const { distribution, isLoading: distributionLoading, error: distributionError } = useDistributionAnalysis(undefined, startDate.toISOString(), endDate.toISOString());
  const { risk, isLoading: riskLoading, error: riskError } = useRiskAssessment(startDate.toISOString(), endDate.toISOString());
  const { timeSeries, isLoading: timeSeriesLoading, error: timeSeriesError } = useTimeSeries(selectedMetric as 'income' | 'expense' | 'balance', startDate.toISOString(), endDate.toISOString());

  const metricCards = useMemo(
    () => [
      { label: 'Mean', value: descriptiveStats?.mean ?? 0 },
      { label: 'Median', value: descriptiveStats?.median ?? 0 },
      { label: 'Std dev', value: descriptiveStats?.standardDeviation ?? 0 },
      { label: 'IQR', value: descriptiveStats?.iqr ?? 0 },
    ],
    [descriptiveStats]
  );

  const typedTimeSeries = (timeSeries ?? []) as TimeSeriesData[];
  const typedCategoryAnalysis = (categoryAnalysis ?? []) as CategoryBreakdown[];
  const typedHistogramData = (distribution?.histogram ?? []) as HistogramBin[];
  const typedSpendingTrends = (spendingTrends ?? []) as SpendingTrend[];

  const trendData = useMemo(
    () => typedTimeSeries.map((item: TimeSeriesData) => ({ x: item.label || item.timestamp, y: item.value })),
    [typedTimeSeries]
  );
  const rollingAverageData = useMemo(() => {
    const values = typedTimeSeries.map((item: TimeSeriesData) => item.value);
    return values.map((_, index) => {
      const window = values.slice(Math.max(0, index - 2), index + 1);
      const average = window.reduce((sum: number, current: number) => sum + current, 0) / window.length;
      return { x: typedTimeSeries[index]?.label || typedTimeSeries[index]?.timestamp || String(index + 1), y: average };
    });
  }, [typedTimeSeries]);

  const histogramData = useMemo(
    () => typedHistogramData.map((bin: HistogramBin) => ({ x: bin.range, y: bin.count })),
    [typedHistogramData]
  );
  const pieData = useMemo(
    () => typedCategoryAnalysis.slice(0, 6).map((item: CategoryBreakdown) => ({ x: item.category, y: item.amount })),
    [typedCategoryAnalysis]
  );

  const overallError = distributionError || riskError || timeSeriesError;
  const isLoading = distributionLoading || riskLoading || timeSeriesLoading;

  if (overallError) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <NetworkError message={overallError.message} onRetry={() => undefined} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top }]} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Analytics intelligence</Text>
        <Text style={styles.heroSubtitle}>Statistical summaries, distribution analysis, risk signals, and trend engineering in one view.</Text>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Time range" subtitle="Control the sampling window for every chart" />
        <View style={styles.chipRow}>
          {(['week', 'month', 'quarter', 'year'] as const).map((range) => (
            <TouchableOpacity key={range} style={[styles.chip, selectedTimeRange === range && styles.chipActive]} onPress={() => setSelectedTimeRange(range)}>
              <Text style={[styles.chipText, selectedTimeRange === range && styles.chipTextActive]}>{range}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Metric focus" subtitle="Switch the time-series lens" />
        <View style={styles.chipRow}>
          {(['income', 'expense', 'balance'] as const).map((metric) => (
            <TouchableOpacity key={metric} style={[styles.chip, selectedMetric === metric && styles.chipActive]} onPress={() => setSelectedMetric(metric)}>
              <Text style={[styles.chipText, selectedMetric === metric && styles.chipTextActive]}>{metric}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Statistical summary" subtitle="Central tendency and spread" />
        <View style={styles.metricGrid}>
          {metricCards.map((item) => (
            <Card key={item.label} style={styles.metricCard}>
              <Text style={styles.metricLabel}>{item.label}</Text>
              <Text style={styles.metricValue}>{formatShortNumber(item.value)}</Text>
            </Card>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Trend analysis" subtitle="Raw values versus rolling average" />
        <Card>
          {isLoading && trendData.length === 0 ? <Text style={styles.placeholder}>Loading trend series...</Text> : <LineChart data={trendData} color={colors.primary} height={240} />}
          {rollingAverageData.length > 0 ? <LineChart data={rollingAverageData} color={colors.chart.blue} height={220} /> : null}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Distribution" subtitle="Histogram and normality signals" />
        <Card>
          {distribution ? (
            <>
              <BarChart data={histogramData} color={colors.chart.orange} height={220} />
              <View style={styles.boxSummary}>
                <Text style={styles.boxTitle}>Boxplot summary</Text>
                <Text style={styles.boxText}>Min {formatShortNumber(distribution.boxPlotData.min)} • Q1 {formatShortNumber(distribution.boxPlotData.q1)} • Median {formatShortNumber(distribution.boxPlotData.median)} • Q3 {formatShortNumber(distribution.boxPlotData.q3)} • Max {formatShortNumber(distribution.boxPlotData.max)}</Text>
                <Text style={styles.boxText}>{distribution.boxPlotData.outliers.length} outlier(s) detected</Text>
                <Text style={styles.boxText}>{distribution.normalityTest.isNormal ? 'Distribution appears approximately normal.' : 'Distribution is non-normal; risk tails may be heavy.'}</Text>
              </View>
            </>
          ) : (
            <Text style={styles.placeholder}>Distribution analysis is loading.</Text>
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Category mix" subtitle="Spending concentration by category" />
        <Card>
          <PieChart data={pieData} height={260} />
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Risk analysis" subtitle="Probability, volatility, and resilience" />
        <Card>
          <View style={styles.riskRow}>
            <View style={styles.riskBadge}>
              <Text style={styles.riskBadgeLabel}>Risk</Text>
              <Text style={styles.riskBadgeValue}>{risk?.riskLevel?.toUpperCase() ?? 'N/A'}</Text>
            </View>
            <View style={styles.riskBadge}>
              <Text style={styles.riskBadgeLabel}>Overspending</Text>
              <Text style={styles.riskBadgeValue}>{formatPercentage(risk?.overspendingRisk ?? 0)}</Text>
            </View>
            <View style={styles.riskBadge}>
              <Text style={styles.riskBadgeLabel}>Volatility</Text>
              <Text style={styles.riskBadgeValue}>{formatPercentage(risk?.incomeVolatility ?? 0)}</Text>
            </View>
          </View>
          <View style={styles.recommendationList}>
            {(risk?.recommendations ?? ['Recommendation details will appear after backend analysis completes.']).map((item, index) => (
              <Text key={index} style={styles.recommendationText}>• {item}</Text>
            ))}
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Statistical interpretation" subtitle="Explainability layer for decision support" />
        <Card>
          {(interpretation?.items ?? []).length > 0 ? (
            interpretation?.items.map((item, index) => (
              <View key={`${item.title}-${index}`} style={styles.interpretationRow}>
                <View style={[styles.interpretationBadge, { backgroundColor: getLevelTint(item.level) }]}>
                  <Text style={styles.interpretationBadgeText}>{item.level}</Text>
                </View>
                <View style={styles.interpretationContent}>
                  <Text style={styles.interpretationTitle}>{item.title}</Text>
                  <Text style={styles.interpretationText}>{item.explanation}</Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.placeholder}>Interpretation insights are loading.</Text>
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Recommendation engine" subtitle="Suggested methods based on dataset profile" />
        <Card>
          {(recommendations?.recommendations ?? []).length > 0 ? (
            recommendations?.recommendations.map((item, index) => (
              <View key={`${item.area}-${index}`} style={styles.recommendationRow}>
                <View style={styles.recommendationHeaderRow}>
                  <Text style={styles.recommendationArea}>{item.area.replace(/_/g, ' ')}</Text>
                  <View style={[styles.priorityChip, { backgroundColor: getPriorityTint(item.priority) }]}>
                    <Text style={styles.priorityChipText}>{item.priority}</Text>
                  </View>
                </View>
                <Text style={styles.recommendationTitle}>{item.recommendation}</Text>
                <Text style={styles.recommendationText}>{item.rationale}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.placeholder}>Recommendation engine is calibrating.</Text>
          )}
        </Card>
      </View>

      {typedSpendingTrends.length > 0 ? (
        <View style={styles.sectionLast}>
          <SectionHeader title="Spending trend feed" subtitle="Backend trend lens for the chosen range" />
          <Card>
            {typedSpendingTrends.slice(0, 5).map((item: SpendingTrend, index: number) => (
              <View key={`${item.period}-${index}`} style={styles.trendFeedRow}>
                <Text style={styles.trendFeedLabel}>{item.period}</Text>
                <Text style={styles.trendFeedValue}>{formatShortNumber(item.amount)}</Text>
              </View>
            ))}
          </Card>
        </View>
      ) : null}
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
  },
  heroTitle: {
    ...typography.h3,
    color: colors.white,
    fontWeight: '800',
  },
  heroSubtitle: {
    ...typography.body2,
    color: colors.white,
    opacity: 0.92,
    marginTop: spacing.xs,
    lineHeight: 22,
  },
  section: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
  },
  sectionLast: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceLight,
    borderRadius: 999,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipText: {
    ...typography.caption,
    color: colors.text.secondary,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  chipTextActive: {
    color: colors.white,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricCard: {
    flex: 1,
    minWidth: '47%',
    marginVertical: 0,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  metricValue: {
    ...typography.h4,
    color: colors.text.primary,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  boxSummary: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
  },
  boxTitle: {
    ...typography.h6,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  boxText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  placeholder: {
    ...typography.body2,
    color: colors.text.secondary,
  },
  riskRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  riskBadge: {
    flex: 1,
    minWidth: '30%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceLight,
  },
  riskBadgeLabel: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  riskBadgeValue: {
    ...typography.h6,
    color: colors.text.primary,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  recommendationList: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  recommendationText: {
    ...typography.body2,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  trendFeedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  trendFeedLabel: {
    ...typography.body2,
    color: colors.text.primary,
    fontWeight: '600',
  },
  trendFeedValue: {
    ...typography.body2,
    color: colors.text.secondary,
  },
  interpretationRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  interpretationBadge: {
    height: 24,
    paddingHorizontal: spacing.sm,
    borderRadius: 999,
    justifyContent: 'center',
  },
  interpretationBadgeText: {
    ...typography.caption,
    color: colors.text.primary,
    textTransform: 'capitalize',
    fontWeight: '700',
  },
  interpretationContent: {
    flex: 1,
  },
  interpretationTitle: {
    ...typography.body2,
    color: colors.text.primary,
    fontWeight: '700',
  },
  interpretationText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  recommendationRow: {
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  recommendationHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  recommendationArea: {
    ...typography.caption,
    color: colors.primary,
    textTransform: 'capitalize',
    fontWeight: '700',
  },
  priorityChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 999,
  },
  priorityChipText: {
    ...typography.caption,
    color: colors.text.primary,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  recommendationTitle: {
    ...typography.body2,
    color: colors.text.primary,
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  recommendationText: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  });

const getLevelTint = (level: string): string => {
  if (level === 'good') return `${colors.success}25`;
  if (level === 'warning') return `${colors.warning}25`;
  if (level === 'critical') return `${colors.error}25`;
  return `${colors.chart.blue}25`;
};

const getPriorityTint = (priority: string): string => {
  if (priority === 'high') return `${colors.error}25`;
  if (priority === 'medium') return `${colors.warning}25`;
  return `${colors.success}25`;
};

export default AnalyticsIntelligenceScreen;