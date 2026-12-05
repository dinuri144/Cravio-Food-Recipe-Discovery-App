/**
 * @format
 */

import React from 'react';
import {
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';
import {
  loginUser,
  logoutUser,
  restoreUserSession,
} from '../src/features/auth/services/authService';
import type { AuthUser } from '../src/features/auth/types/authTypes';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider } from 'react-redux';
import type { MainStackParamList } from '../src/navigation/types';
import { RecipeDetailsScreen } from '../src/features/recipes/screens/RecipeDetailsScreen';
import { useGetMealDetailsQuery } from '../src/features/recipes/services/recipeApi';
import { PasswordInput } from '../src/components/PasswordInput';
import { store } from '../src/app/store/store';

jest.mock('react-native-vector-icons/Feather', () => 'Feather');
jest.mock('react-native-vector-icons/FontAwesome', () => 'FontAwesome');
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn().mockResolvedValue(null),
    setItem: jest.fn().mockResolvedValue(undefined),
    removeItem: jest.fn().mockResolvedValue(undefined),
  },
}));
jest.mock('../src/features/recipes/services/recipeApi', () => ({
  useSearchMealsQuery: jest.fn(() => ({
    data: { meals: null },
    isFetching: false,
    refetch: jest.fn(),
  })),
  useGetMealCategoriesQuery: jest.fn(() => ({
    data: { categories: [] },
    isLoading: false,
    refetch: jest.fn(),
  })),
  useFilterMealsByCategoryQuery: jest.fn(() => ({
    data: { meals: null },
    isFetching: false,
    refetch: jest.fn(),
  })),
  useGetMealDetailsQuery: jest.fn(() => ({
    data: {
      meals: [
        {
          idMeal: 'recipe-123',
          strMeal: 'Test recipe',
          strMealThumb: '',
          strCategory: 'Beef',
          strArea: 'British',
          strInstructions: 'Cook the recipe.',
        },
      ],
    },
    isLoading: false,
    refetch: jest.fn(),
  })),
  useGetRandomMealQuery: jest.fn(() => ({
    data: { meals: null },
    isLoading: false,
    refetch: jest.fn(),
  })),
}));
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
}));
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

const RecipeStack = createNativeStackNavigator<MainStackParamList>();

const RecipeDetailsHost: React.FC = () => (
  <Provider store={store}>
    <NavigationContainer>
      <RecipeStack.Navigator initialRouteName="RecipeDetails">
        <RecipeStack.Screen
          name="RecipeDetails"
          component={RecipeDetailsScreen}
          initialParams={{ recipeId: 'recipe-123' }}
        />
      </RecipeStack.Navigator>
    </NavigationContainer>
  </Provider>
);

test('shows login when there is no restored session', async () => {
  const { getByText } = await render(<App />);

  expect(getByText('Welcome back')).toBeTruthy();
  expect(getByText('Log in')).toBeTruthy();
});

test('navigates between login and registration', async () => {
  const { getByText } = await render(<App />);

  await fireEvent.press(getByText('Sign up'));
  await waitFor(() => expect(getByText('Make yourself at home')).toBeTruthy());

  await fireEvent.press(getByText('Log in'));
  await waitFor(() => expect(getByText('Welcome back')).toBeTruthy());
});

test('login opens tabs and logout returns to authentication', async () => {
  const user: AuthUser = {
    id: 1,
    username: 'cravio-user',
    firstName: 'Cravio',
    lastName: 'User',
    email: 'user@example.com',
  };
  jest.mocked(loginUser).mockResolvedValue(user);
  jest.mocked(logoutUser).mockResolvedValue(undefined);

  const { getByLabelText, getByText } = await render(<App />);
  await fireEvent.changeText(getByLabelText('Username'), user.username);
  await fireEvent.changeText(getByLabelText('Password'), 'password123');
  await fireEvent.press(getByText('Log in'));

  await waitFor(() => expect(getByText('Good food, Cravio')).toBeTruthy());
  expect(getByText('Favourites')).toBeTruthy();
  expect(getByText('Profile')).toBeTruthy();

  await fireEvent.press(getByText('Favourites'));
  await waitFor(() =>
    expect(
      getByText(
        'No favourites yet. Save a recipe with the heart to find it here.',
      ),
    ).toBeTruthy(),
  );

  await fireEvent.press(getByText('Profile'));
  await waitFor(() => expect(getByText('Welcome, Cravio!')).toBeTruthy());
  await fireEvent.press(getByText('Log out'));

  await waitFor(() => expect(getByText('Welcome back')).toBeTruthy());
});

test('restores a valid session into the main navigator', async () => {
  const user: AuthUser = {
    id: 2,
    username: 'restored-user',
    firstName: 'Restored',
    lastName: 'User',
    email: 'restored@example.com',
  };
  jest.mocked(restoreUserSession).mockResolvedValue(user);

  const { getByText } = await render(<App />);

  await waitFor(() =>
    expect(getByText('Good food, Restored')).toBeTruthy(),
  );
  expect(getByText('Favourites')).toBeTruthy();
});

test('recipe details receives the recipe ID from its route', async () => {
  const { getByText } = await render(<RecipeDetailsHost />);

  expect(getByText('Test recipe')).toBeTruthy();
  expect(useGetMealDetailsQuery).toHaveBeenCalledWith('recipe-123');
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
