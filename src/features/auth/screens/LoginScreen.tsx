import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CustomButton } from '../../../components/CustomButton';
import { CustomInput } from '../../../components/CustomInput';
import { PasswordInput } from '../../../components/PasswordInput';
import { theme } from '../../../theme/theme';
import type { AuthUser } from '../types/authTypes';
import { loginSchema, type LoginFormValues } from '../validation/authSchemas';
import { loginUser } from '../services/authService';
import { AuthLayout } from '../components/AuthLayout';

interface LoginScreenProps {
  onBackToSplash: () => void;
  onRegister: () => void;
  onAuthenticated: (user: AuthUser) => void;
  sessionMessage?: string;
  onRetrySession?: () => void;
  isRetryingSession?: boolean;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onBackToSplash,
  onRegister,
  onAuthenticated,
  sessionMessage,
  onRetrySession,
  isRetryingSession = false,
}) => {
  const [requestError, setRequestError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const submit = handleSubmit(async values => {
    setRequestError(null);
    try {
      const user = await loginUser(values);
      onAuthenticated(user);
    } catch (error) {
      setRequestError(
        error instanceof Error
          ? error.message
          : 'Unable to sign in. Please try again.',
      );
    }
  });

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to pick up where your next great meal begins."
      footerPrompt="Don't have an account?"
      footerAction="Sign up"
      onFooterPress={onRegister}
      onBackPress={onBackToSplash}
    >
      {sessionMessage ? (
        <View accessibilityRole="alert" style={styles.messageBox}>
          <Text style={styles.messageText}>{sessionMessage}</Text>
          {onRetrySession ? (
            <CustomButton
              title="Retry session check"
              variant="outline"
              loading={isRetryingSession}
              disabled={isSubmitting || isRetryingSession}
              onPress={onRetrySession}
              style={styles.retryButton}
            />
          ) : null}
        </View>
      ) : null}
      {requestError ? (
        <Text accessibilityRole="alert" style={styles.errorMessage}>
          {requestError}
        </Text>
      ) : null}
      <Controller
        control={control}
        name="username"
        render={({ field }) => (
          <CustomInput
            label="Username"
            iconName="user"
            placeholder="Your username"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="username"
            returnKeyType="next"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            error={errors.username?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <PasswordInput
            label="Password"
            placeholder="Your password"
            textContentType="password"
            returnKeyType="done"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            error={errors.password?.message}
          />
        )}
      />
      <CustomButton
        title="Log in"
        iconName="arrow-right"
        loading={isSubmitting}
        disabled={isRetryingSession}
        onPress={submit}
      />
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  messageBox: {
    marginBottom: theme.spacing.md,
  },
  messageText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    lineHeight: theme.typography.lineHeight.body,
  },
  retryButton: {
    marginTop: theme.spacing.sm,
  },
  errorMessage: {
    color: theme.colors.error,
    fontSize: theme.typography.fontSize.sm,
    marginBottom: theme.spacing.md,
  },
});
