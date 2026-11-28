import React from 'react';
import { Alert } from 'react-native';
import { CustomButton } from '../../../components/CustomButton';
import { CustomInput } from '../../../components/CustomInput';
import { PasswordInput } from '../../../components/PasswordInput';
import { AuthLayout } from '../components/AuthLayout';

interface RegisterScreenProps {
  onBackToSplash: () => void;
  onLogin: () => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  onBackToSplash,
  onLogin,
}) => (
  <AuthLayout
    title="Make yourself at home"
    description="Create an account and keep all your favourite recipes close."
    footerPrompt="Already have an account?"
    footerAction="Log in"
    onFooterPress={onLogin}
    onBackPress={onBackToSplash}
  >
    <CustomInput
      label="Full name"
      iconName="user"
      placeholder="How should we call you?"
      autoCapitalize="words"
      textContentType="name"
      returnKeyType="next"
    />
    <CustomInput
      label="Username"
      iconName="at-sign"
      placeholder="Choose a username"
      autoCapitalize="none"
      autoCorrect={false}
      textContentType="username"
      returnKeyType="next"
    />
    <CustomInput
      label="Email address"
      iconName="mail"
      placeholder="you@example.com"
      autoCapitalize="none"
      autoCorrect={false}
      keyboardType="email-address"
      textContentType="emailAddress"
      returnKeyType="next"
    />
    <PasswordInput
      label="Password"
      placeholder="Create a password"
      textContentType="newPassword"
      returnKeyType="next"
    />
    <PasswordInput
      label="Confirm password"
      placeholder="Enter your password again"
      textContentType="newPassword"
      returnKeyType="done"
    />
    <CustomButton
      title="Create account"
      iconName="arrow-right"
      onPress={() =>
        Alert.alert(
          'Coming soon',
          'Account creation will be connected in a later stage.',
        )
      }
    />
  </AuthLayout>
);
