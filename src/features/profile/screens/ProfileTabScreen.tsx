import React from 'react';
import { Text } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import { logout } from '../../auth/authSlice';
import { HomeScreen } from '../../auth/screens/HomeScreen';

export const ProfileTabScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);

  if (!user) {
    return <Text>Profile information is unavailable.</Text>;
  }

  return (
    <HomeScreen
      user={user}
      onLogout={() => dispatch(logout()).unwrap()}
    />
  );
};
