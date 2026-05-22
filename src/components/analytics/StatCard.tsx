import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../common/Card';
import { colors, spacing, typography } from '@theme';
import { formatCurrency, formatNumber, formatPercentage } from '@utils/formatters';

interface StatCardProps {
  label: string;
  value: number;
  icon?: string;
  color?: string;
  format?: 'currency' | 'number' | 'percentage' | 'custom';
  customFormat?: (value: number) => string;
  trend?: {
    value: number;
    direction: 'up' | 'down';
  };
  onPress?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  color = colors.primary,
  format = 'currency',
  customFormat,
  trend,
  onPress,
}) => {
  const getFormattedValue = () => {
    if (customFormat) return customFormat(value);
    switch (format) {
      case 'currency':
        return formatCurrency(value);
      case 'percentage':
        return formatPercentage(value);
      case 'number':
        return formatNumber(value);
      default:
        return value.toString();
    }
  };

  const getTrendColor = () => (trend?.direction === 'up' ? colors.success : colors.error);

  return (
    <Card style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        {icon && (
          <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
            <Ionicons name={icon as any} size={24} color={color} />
          </View>
        )}
        <View style={styles.titleSection}>
          <Text style={styles.label}>{label}</Text>
          {trend && (
            <View style={styles.trendContainer}>
              <Ionicons
                name={trend.direction === 'up' ? 'arrow-up' : 'arrow-down'}
                size={14}
                color={getTrendColor()}
              />
              <Text style={[styles.trend, { color: getTrendColor() }]}>
                {formatPercentage(Math.abs(trend.value))}
              </Text>
            </View>
          )}
        </View>
      </View>
      <Text style={[styles.value, { color }]}>
        {getFormattedValue()}
      </Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  titleSection: {
    flex: 1,
  },
  label: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  trend: {
    ...typography.caption,
    marginLeft: spacing.xs,
  },
  value: {
    ...typography.h4,
    fontWeight: '700',
  },
});

export default StatCard;
