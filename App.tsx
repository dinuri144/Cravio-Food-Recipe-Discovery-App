import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { theme } from './src/theme/theme';
import type { AuthUser } from './src/features/auth/types/authTypes';
import { AuthApiError } from './src/features/auth/services/authApi';
import {
  logoutUser,
  restoreUserSession,
} from './src/features/auth/services/authService';
import { HomeScreen } from './src/features/auth/screens/HomeScreen';
import { LoginScreen } from './src/features/auth/screens/LoginScreen';
import { RegisterScreen } from './src/features/auth/screens/RegisterScreen';
import { SplashScreen } from './src/features/auth/screens/SplashScreen';

function App() {
  const [screen, setScreen] = useState<
    'splash' | 'login' | 'register' | 'home'
  >('login');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [sessionMessage, setSessionMessage] = useState<string>();

  const restoreSession = useCallback(async () => {
    setIsRestoring(true);
    setSessionMessage(undefined);
    try {
      const restoredUser = await restoreUserSession();
      if (restoredUser) {
        setUser(restoredUser);
        setScreen('home');
      }
    } catch (error) {
      setSessionMessage(
        error instanceof AuthApiError &&
          (error.status === 401 || error.status === 403)
          ? 'Your session expired. Please sign in again.'
          : 'We could not verify your saved session. Your credentials were kept; check your connection and retry or sign in.',
      );
    } finally {
      setIsRestoring(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setSessionMessage(undefined);
    setScreen('login');
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {isRestoring ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Checking your session...</Text>
        </View>
      ) : screen === 'home' && user ? (
        <HomeScreen user={user} onLogout={handleLogout} />
      ) : screen === 'splash' ? (
        <SplashScreen
          onLogin={() => setScreen('login')}
          onRegister={() => setScreen('register')}
        />
      ) : screen === 'login' ? (
        <LoginScreen
          onBackToSplash={() => setScreen('splash')}
          onRegister={() => setScreen('register')}
          onAuthenticated={authenticatedUser => {
            setUser(authenticatedUser);
            setSessionMessage(undefined);
            setScreen('home');
          }}
          sessionMessage={sessionMessage}
          onRetrySession={restoreSession}
          isRetryingSession={isRestoring}
        />
      ) : (
        <RegisterScreen
          onBackToSplash={() => setScreen('splash')}
          onLogin={() => setScreen('login')}
        />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginTop: theme.spacing.md,
  },
});

export default App;
