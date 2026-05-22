import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

// Auth Stack Parameters
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// App Tab Parameters
export type AppTabParamList = {
  Dashboard: undefined;
  Analytics: undefined;
  Upload: undefined;
  Transactions: undefined;
  Notifications: undefined;
  Profile: undefined;
};

// Root Stack Parameters
export type RootStackParamList = {
  Auth: undefined;
  App: undefined;
};

// Navigation Props Types
export type AuthStackScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  T
>;

export type AppTabScreenProps<T extends keyof AppTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<AppTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

// Utility types for screens
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
