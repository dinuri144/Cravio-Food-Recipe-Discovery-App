import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../app/store/hooks';
import {
  restoreSession,
  setAuthenticated,
  setUser,
} from '../features/auth/authSlice';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../features/auth/screens/RegisterScreen';
import { SplashScreen } from '../features/auth/screens/SplashScreen';
import type { AuthStackParamList } from './types';
import type { AuthScreenProps } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

const SplashRoute: React.FC<AuthScreenProps<'Splash'>> = ({ navigation }) => (
  <SplashScreen
    onLogin={() => navigation.navigate('Login')}
    onRegister={() => navigation.navigate('Register')}
  />
);

const LoginRoute: React.FC<AuthScreenProps<'Login'>> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const sessionError = useAppSelector(state => state.auth.sessionError);
  const isRetryingSession = useAppSelector(
    state => state.auth.isInitializing,
  );

  return (
    <LoginScreen
      onBackToSplash={() => navigation.navigate('Splash')}
      onRegister={() => navigation.navigate('Register')}
      onAuthenticated={user => {
        dispatch(setUser(user));
        dispatch(setAuthenticated(true));
      }}
      sessionMessage={sessionError ?? undefined}
      onRetrySession={() => {
        dispatch(restoreSession());
      }}
      isRetryingSession={isRetryingSession}
    />
  );
};

const RegisterRoute: React.FC<AuthScreenProps<'Register'>> = ({
  navigation,
}) => (
  <RegisterScreen
    onBackToSplash={() => navigation.navigate('Splash')}
    onLogin={() => navigation.reset({ index: 0, routes: [{ name: 'Login' }] })}
  />
);

export const AuthNavigator: React.FC = () => (
  <Stack.Navigator
    initialRouteName="Login"
    screenOptions={{ headerShown: false }}
  >
    <Stack.Screen name="Splash" component={SplashRoute} />
    <Stack.Screen name="Login" component={LoginRoute} />
    <Stack.Screen name="Register" component={RegisterRoute} />
  </Stack.Navigator>
);
