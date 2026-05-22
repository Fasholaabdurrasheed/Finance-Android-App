import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Screens - Auth
import LoginScreen from '@screens/auth/LoginScreen';
import RegisterScreen from '@screens/auth/RegisterScreen';

// Screens - App
import DashboardScreen from '@screens/dashboard/DashboardIntelligenceScreen';
import AnalyticsScreen from '@screens/analytics/AnalyticsIntelligenceScreen';
import TransactionsScreen from '@screens/transactions/TransactionsScreen';
import NotificationsScreen from '@screens/notifications/NotificationCenterScreen';
import UploadScreen from '@screens/uploads/UploadScreen';
import ProfileScreen from '@screens/profile/ProfileScreen';

// Theme
import { appTheme, colors } from '@theme';

// Hooks & Store
import { useAuth } from '@hooks/useAuth';
import { useAuthStore } from '@store/useAuthStore';
import { NetworkError } from '@components/common';

// Navigation Types
import type { 
  RootStackParamList, 
  AuthStackParamList, 
  AppTabParamList 
} from '@navigation/types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppTab = createBottomTabNavigator<AppTabParamList>();

const DashboardNavigator = () => (
  <AppTab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: any = 'home';

        if (route.name === 'Dashboard') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'Analytics') {
          iconName = focused ? 'analytics' : 'analytics-outline';
        } else if (route.name === 'Transactions') {
          iconName = focused ? 'swap-vertical' : 'swap-vertical-outline';
        } else if (route.name === 'Upload') {
          iconName = focused ? 'cloud-upload' : 'cloud-upload-outline';
        } else if (route.name === 'Notifications') {
          iconName = focused ? 'notifications' : 'notifications-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'person' : 'person-outline';
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.gray600,
      tabBarStyle: {
        backgroundColor: colors.white,
        borderTopColor: colors.border,
        borderTopWidth: 1,
        height: 60,
        paddingBottom: 8,
      },
      tabBarLabelStyle: {
        fontSize: 11,
        marginTop: 2,
      },
    })}
  >
    <AppTab.Screen
      name="Dashboard"
      component={DashboardScreen}
      options={{ title: 'Dashboard' }}
    />
    <AppTab.Screen
      name="Analytics"
      component={AnalyticsScreen}
      options={{ title: 'Analytics' }}
    />
    <AppTab.Screen
      name="Upload"
      component={UploadScreen}
      options={{ title: 'Upload' }}
    />
    <AppTab.Screen
      name="Transactions"
      component={TransactionsScreen}
      options={{ title: 'Transactions' }}
    />
    <AppTab.Screen
      name="Notifications"
      component={NotificationsScreen}
      options={{ title: 'Notifications' }}
    />
    <AppTab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{ title: 'Profile' }}
    />
  </AppTab.Navigator>
);

const AuthNavigator = () => (
  <AuthStack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

const RootNavigator = () => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <RootStack.Navigator
      key={isAuthenticated ? 'app' : 'auth'}
      screenOptions={{ headerShown: false }}
    >
      {isAuthenticated ? (
        <RootStack.Screen name="App" component={DashboardNavigator} />
      ) : (
        <RootStack.Screen name="Auth" component={AuthNavigator} />
      )}
    </RootStack.Navigator>
  );
};

const App = () => {
  const { isLoading: authLoading, retryInit } = useAuth();
  const { initError, clearInitError } = useAuthStore();

  return (
    <SafeAreaProvider>
      <PaperProvider theme={appTheme}>
        <NavigationContainer>
          {initError ? (
            <NetworkError
              message={initError}
              onRetry={() => {
                clearInitError();
                retryInit();
              }}
            />
          ) : authLoading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <RootNavigator />
          )}
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
};

export default App;
