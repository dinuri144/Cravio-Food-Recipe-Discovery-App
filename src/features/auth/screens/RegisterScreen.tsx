import React, { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CustomButton } from '../../../components/CustomButton';
import { CustomInput } from '../../../components/CustomInput';
import { PasswordInput } from '../../../components/PasswordInput';
import { theme } from '../../../theme/theme';
import { AuthLayout } from '../components/AuthLayout';
import { registerUser } from '../services/authService';
import {
  registerSchema,
  type RegisterFormValues,
} from '../validation/authSchemas';

interface RegisterScreenProps {
  onBackToSplash: () => void;
  onLogin: () => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  onBackToSplash,
  onLogin,
}) => {
  const [requestError, setRequestError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const submit = handleSubmit(async values => {
    setRequestError(null);
    const [firstName, ...lastNameParts] = values.fullName.trim().split(/\s+/);

    try {
      await registerUser({
        firstName,
        lastName: lastNameParts.join(' '),
        username: values.username,
        email: values.email,
        password: values.password,
      });
      Alert.alert(
        'Registration submitted',
        'DummyJSON simulated account creation. This account cannot be used to sign in; please use a documented DummyJSON test account.',
        [{ text: 'OK', onPress: onLogin }],
      );
    } catch (error) {
      setRequestError(
        error instanceof Error
          ? error.message
          : 'Unable to submit your registration. Please try again.',
      );
    }
  });

  return (
    <AuthLayout
      title="Make yourself at home"
      description="Create an account and keep all your favourite recipes close."
      footerPrompt="Already have an account?"
      footerAction="Log in"
      onFooterPress={onLogin}
      onBackPress={onBackToSplash}
    >
      {requestError ? (
        <Text accessibilityRole="alert" style={styles.errorMessage}>
          {requestError}
        </Text>
      ) : null}
      <Controller
        control={control}
        name="fullName"
        render={({ field }) => (
          <CustomInput
            label="Full name"
            iconName="user"
            placeholder="How should we call you?"
            autoCapitalize="words"
            textContentType="name"
            returnKeyType="next"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            error={errors.fullName?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="username"
        render={({ field }) => (
          <CustomInput
            label="Username"
            iconName="at-sign"
            placeholder="Choose a username"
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
        name="email"
        render={({ field }) => (
          <CustomInput
            label="Email address"
            iconName="mail"
            placeholder="you@example.com"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            error={errors.email?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field }) => (
          <PasswordInput
            label="Password"
            placeholder="Create a password"
            textContentType="newPassword"
            returnKeyType="next"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            error={errors.password?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="confirmPassword"
        render={({ field }) => (
          <PasswordInput
            label="Confirm password"
            placeholder="Enter your password again"
            textContentType="newPassword"
            returnKeyType="done"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            error={errors.confirmPassword?.message}
          />
        )}
      />
      <Text style={styles.simulationNote}>
        Registration is simulated by DummyJSON and does not create a sign-in
        account.
      </Text>
      <CustomButton
        title="Create account"
        iconName="arrow-right"
        loading={isSubmitting}
        onPress={submit}
      />
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  errorMessage: {
    color: theme.colors.error,
    fontSize: theme.typography.fontSize.sm,
    marginBottom: theme.spacing.md,
  },
  simulationNote: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.xs,
    lineHeight: theme.typography.lineHeight.body,
    marginBottom: theme.spacing.md,
  },
});
