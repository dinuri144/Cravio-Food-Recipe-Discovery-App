import React from 'react';
import { Alert } from 'react-native';
import { CustomButton } from '../../../components/CustomButton';
import { CustomInput } from '../../../components/CustomInput';
import { PasswordInput } from '../../../components/PasswordInput';
import { AuthLayout } from '../components/AuthLayout';

interface LoginScreenProps {
  onBackToSplash: () => void;
  onRegister: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onBackToSplash,
  onRegister,
}) => (
  <AuthLayout
    title="Welcome back"
    description="Sign in to pick up where your next great meal begins."
    footerPrompt="Don't have an account?"
    footerAction="Sign up"
    onFooterPress={onRegister}
    onBackPress={onBackToSplash}
  >
    <CustomInput
      label="Username"
      iconName="user"
      placeholder="Your username"
      autoCapitalize="none"
      autoCorrect={false}
      textContentType="username"
      returnKeyType="next"
    />
    <PasswordInput
      label="Password"
      placeholder="Your password"
      textContentType="password"
      returnKeyType="done"
    />
    <CustomButton
      title="Log in"
      iconName="arrow-right"
      onPress={() =>
        Alert.alert(
          'Coming soon',
          'Sign-in will be connected in a later stage.',
        )
      }
    />
  </AuthLayout>
);
