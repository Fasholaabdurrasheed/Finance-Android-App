import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Input, Card } from '@components/common';
import { colors, spacing, typography } from '@theme';
import { validateEmail } from '@utils/validators';
import { useAuth } from '@hooks/useAuth';
import { logger } from '@utils/logger';
import type { AuthStackScreenProps } from '@navigation/types';

type LoginScreenProps = AuthStackScreenProps<'Login'>;

const LoginScreen = ({ navigation }: LoginScreenProps) => {
  const insets = useSafeAreaInsets();
  const { login, isLoading, error } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleLogin = async () => {
    // Validate
    let hasError = false;
    
    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email');
      hasError = true;
    } else {
      setEmailError('');
    }

    if (!password || password.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      hasError = true;
    } else {
      setPasswordError('');
    }

    if (hasError) return;

    try {
      await login(email, password);
      // Navigation will be handled by auth context
    } catch (err) {
      logger.error('Login failed', err);
    }
  };

  const handleRegisterPress = () => {
    navigation.navigate('Register');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.logo}>Finance App</Text>
        <Text style={styles.tagline}>Your Financial Intelligence Platform</Text>
      </View>

      <Card style={styles.card}>
        <Input
          label="Email"
          placeholder="Enter your email"
          value={email}
          onChangeText={setEmail}
          error={emailError}
          keyboardType="email-address"
          icon="mail"
        />

        <Input
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          error={passwordError}
          secureTextEntry
          icon="lock-closed"
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <Button
          title="Login"
          onPress={handleLogin}
          loading={isLoading}
          fullWidth
          style={styles.loginButton}
        />

        <Text style={styles.registerPrompt}>
          Don't have an account?{' '}
          <Text style={styles.registerLink} onPress={handleRegisterPress}>
            Register
          </Text>
        </Text>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.md,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logo: {
    ...typography.h2,
    color: colors.primary,
    fontWeight: '700',
  },
  tagline: {
    ...typography.body2,
    color: colors.text.secondary,
    marginTop: spacing.sm,
  },
  card: {
    marginVertical: 0,
  },
  error: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  loginButton: {
    marginTop: spacing.lg,
  },
  registerPrompt: {
    ...typography.body2,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  registerLink: {
    color: colors.primary,
    fontWeight: '600',
  },
});

export default LoginScreen;
