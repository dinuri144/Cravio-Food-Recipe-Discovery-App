import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { CustomButton } from '../../../components/CustomButton';
import { ScreenContainer } from '../../../components/ScreenContainer';
import { theme } from '../../../theme/theme';
import type { AuthUser } from '../types/authTypes';

interface HomeScreenProps {
  user: AuthUser;
  onLogout: () => Promise<void>;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ user, onLogout }) => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = async () => {
    setIsLoggingOut(true);
    try {
      await onLogout();
    } catch {
      Alert.alert(
        'Unable to log out',
        'Your secure credentials could not be cleared. Please try again.',
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <ScreenContainer contentContainerStyle={styles.content}>
      <View style={styles.profileIcon}>
        <Feather name="user" size={32} color={theme.colors.primary} />
      </View>
      <Text style={styles.title}>Welcome, {user.firstName}!</Text>
      <Text style={styles.description}>
        You are signed in as @{user.username}
      </Text>
      <Text style={styles.email}>{user.email}</Text>
      <CustomButton
        title="Log out"
        iconName="log-out"
        loading={isLoggingOut}
        onPress={logout}
        style={styles.logoutButton}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  profileIcon: {
    width: 76,
    height: 76,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.softSurface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    textAlign: 'center',
  },
  description: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.md,
    marginTop: theme.spacing.sm,
  },
  email: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginTop: theme.spacing.xs,
  },
  logoutButton: {
    width: '100%',
    maxWidth: 360,
    marginTop: theme.spacing.xl,
  },
});
