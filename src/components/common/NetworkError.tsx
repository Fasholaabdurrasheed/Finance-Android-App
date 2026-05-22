import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import { colors } from '@theme';

interface Props {
  message?: string;
  onRetry?: () => void;
}

const NetworkError: React.FC<Props> = ({ message = 'Network error', onRetry }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Unable to connect</Text>
      <Text style={styles.message}>{message}</Text>
      <View style={styles.button}>
        <Button title="Retry" onPress={onRetry} color={colors.primary} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.white,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: colors.gray600,
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    width: '60%',
  },
});

export default NetworkError;
