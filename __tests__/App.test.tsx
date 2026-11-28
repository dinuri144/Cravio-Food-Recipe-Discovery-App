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

import App from '../App';

test('starts on the Cravio splash screen', async () => {
  const { getByText } = await render(<App />);

  expect(getByText('Get started')).toBeTruthy();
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
