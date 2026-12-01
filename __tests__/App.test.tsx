/**
 * @format
 */

import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { PasswordInput } from '../src/components/PasswordInput';

jest.mock('react-native-vector-icons/Feather', () => 'Feather');
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
jest.mock('../src/features/auth/services/authService', () => ({
  loginUser: jest.fn(),
  logoutUser: jest.fn(),
  restoreUserSession: jest.fn().mockResolvedValue(null),
}));

import App from '../App';

test('shows login when there is no restored session', async () => {
  const { getByText } = await render(<App />);

  expect(getByText('Welcome back')).toBeTruthy();
  expect(getByText('Log in')).toBeTruthy();
});

test('toggles password visibility', async () => {
  const { getByLabelText, getByPlaceholderText } = await render(
    <PasswordInput label="Password" placeholder="Your password" />,
  );

  expect(getByPlaceholderText('Your password').props.secureTextEntry).toBe(
    true,
  );
  await fireEvent.press(getByLabelText('Show password'));
  expect(getByPlaceholderText('Your password').props.secureTextEntry).toBe(
    false,
  );
});
