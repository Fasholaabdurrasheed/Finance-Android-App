import { MD3LightTheme } from 'react-native-paper';
import { colors } from './colors';
import { spacing, sizes, borderRadius } from './spacing';
import { typography } from './typography';

export const appTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    onPrimary: colors.white,
    primaryContainer: colors.primaryLight,
    onPrimaryContainer: colors.primary,
    secondary: colors.primaryLight,
    error: colors.error,
    errorContainer: colors.error,
    background: colors.background,
    surface: colors.surface,
    surfaceVariant: colors.surfaceLight,
    outline: colors.gray300,
    outlineVariant: colors.gray200,
  },
};

export const theme = {
  colors,
  spacing,
  sizes,
  borderRadius,
  typography,
  appTheme,
};

export default theme;
