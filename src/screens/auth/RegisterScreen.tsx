import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Input, Card } from '@components/common';
import { colors, spacing, typography } from '@theme';
import { validateEmail } from '@utils/validators';
import { useAuth } from '@hooks/useAuth';
import { logger } from '@utils/logger';
import type { AuthStackScreenProps } from '@navigation/types';

type RegisterScreenProps = AuthStackScreenProps<'Register'>;

const RegisterScreen = ({ navigation }: RegisterScreenProps) => {
  const insets = useSafeAreaInsets();
  const { register, isLoading, error } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstNameError, setFirstNameError] = useState('');
  const [lastNameError, setLastNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  const handleRegister = async () => {
    let hasError = false;

    if (!firstName || firstName.length < 2) {
      setFirstNameError('First name must be at least 2 characters');
      hasError = true;
    } else {
      setFirstNameError('');
    }

    if (!lastName || lastName.length < 2) {
      setLastNameError('Last name must be at least 2 characters');
      hasError = true;
    } else {
      setLastNameError('');
    }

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

    if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match');
      hasError = true;
    } else {
      setConfirmPasswordError('');
    }

    if (hasError) return;

    try {
      await register(firstName, lastName, email, password, confirmPassword);
      // Navigation will be handled by auth context
    } catch (err) {
      logger.error('Register failed', err);
    }
  };

  const handleLoginPress = () => {
    navigation.navigate('Login');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.logo}>Create Account</Text>
        <Text style={styles.tagline}>Join Finance App Today</Text>
      </View>

      <Card style={styles.card}>
        <Input
          label="First Name"
          placeholder="Enter your first name"
          value={firstName}
          onChangeText={setFirstName}
          error={firstNameError}
          icon="person"
        />

        <Input
          label="Last Name"
          placeholder="Enter your last name"
          value={lastName}
          onChangeText={setLastName}
          error={lastNameError}
          icon="person"
        />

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

        <Input
          label="Confirm Password"
          placeholder="Confirm your password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={confirmPasswordError}
          secureTextEntry
          icon="lock-closed"
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <Button
          title="Register"
          onPress={handleRegister}
          loading={isLoading}
          fullWidth
          style={styles.registerButton}
        />

        <Text style={styles.loginPrompt}>
          Already have an account?{' '}
          <Text style={styles.loginLink} onPress={handleLoginPress}>
            Login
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
  registerButton: {
    marginTop: spacing.lg,
  },
  loginPrompt: {
    ...typography.body2,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  loginLink: {
    color: colors.primary,
    fontWeight: '600',
  },
});

export default RegisterScreen;
