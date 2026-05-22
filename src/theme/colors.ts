// Color Palette
export const colors = {
  // Primary
  primary: '#FF8C00',
  primaryLight: '#FFA500',
  primaryDark: '#E67E00',

  // Status Colors
  success: '#4CAF50',
  error: '#FF5252',
  warning: '#FFC107',
  info: '#2196F3',

  // Neutrals
  white: '#FFFFFF',
  black: '#000000',
  background: '#FFFFFF',
  surface: '#F5F5F5',
  surfaceLight: '#FAFAFA',

  // Gray Scale
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',

  // Semantic
  text: {
    primary: '#1A1A1A',
    secondary: '#666666',
    disabled: '#BDBDBD',
    inverse: '#FFFFFF',
  },

  border: '#E0E0E0',
  divider: '#F0F0F0',

  // Chart Colors
  chart: {
    blue: '#2196F3',
    green: '#4CAF50',
    red: '#FF5252',
    orange: '#FF8C00',
    purple: '#9C27B0',
    cyan: '#00BCD4',
    pink: '#E91E63',
  },

  // Shadows
  shadow: {
    light: 'rgba(0, 0, 0, 0.08)',
    medium: 'rgba(0, 0, 0, 0.1)',
    dark: 'rgba(0, 0, 0, 0.12)',
  },
};

export type ColorKeys = keyof typeof colors;
