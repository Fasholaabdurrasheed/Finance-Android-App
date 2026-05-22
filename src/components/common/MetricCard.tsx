import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography, borderRadius, shadows } from '@theme';

interface MetricCardProps {
  label: string;
  value: string;
  detail?: string;
  accentColor?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, detail, accentColor = colors.primary }) => {
  return (
    <View style={[styles.card, { borderTopColor: accentColor }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    borderTopWidth: 3,
    padding: spacing.md,
    ...shadows.soft,
  },
  label: {
    ...typography.caption,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  value: {
    ...typography.h4,
    color: colors.text.primary,
    fontWeight: '800',
  },
  detail: {
    ...typography.caption,
    color: colors.gray600,
    marginTop: spacing.xs,
  },
});

export default MetricCard;