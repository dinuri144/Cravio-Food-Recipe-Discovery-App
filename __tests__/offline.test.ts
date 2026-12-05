import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getConnectivityStatus,
} from '../src/features/network/connectivitySlice';
import {
  cacheCategoryResults,
  cacheRecipeDetails,
  getCachedCategory,
  getCachedRecipeDetails,
  searchCachedRecipes,
} from '../src/features/recipes/services/recipeCache';
import type { Meal } from '../src/types/recipe';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

const chickenMeal: Meal = {
  idMeal: '52772',
  strMeal: 'Teriyaki Chicken Casserole',
  strMealThumb: 'https://example.com/chicken.jpg',
  strCategory: 'Chicken',
  strArea: 'Japanese',
  strInstructions: 'Cook the casserole.',
  strIngredient1: 'Chicken',
  strMeasure1: '2 cups',
};

const mockStorage = new Map<string, string>();

beforeEach(() => {
  jest.clearAllMocks();
  mockStorage.clear();
  jest.mocked(AsyncStorage.getItem).mockImplementation(
    async key => mockStorage.get(key) ?? null,
  );
  jest.mocked(AsyncStorage.setItem).mockImplementation(async (key, value) => {
    mockStorage.set(key, value);
  });
  jest.mocked(AsyncStorage.removeItem).mockImplementation(async key => {
    mockStorage.delete(key);
  });
});

test('derives online and offline connectivity safely', () => {
  expect(getConnectivityStatus(false, true)).toBe('offline');
  expect(getConnectivityStatus(true, false)).toBe('offline');
  expect(getConnectivityStatus(true, true)).toBe('online');
  expect(getConnectivityStatus(null, null)).toBe('unknown');
});

test('saves, updates, and retrieves cached recipe details', async () => {
  await cacheRecipeDetails(chickenMeal);
  await cacheRecipeDetails({
    ...chickenMeal,
    strInstructions: 'Updated cooking instructions.',
  });

  await expect(getCachedRecipeDetails('52772')).resolves.toMatchObject({
    idMeal: '52772',
    strInstructions: 'Updated cooking instructions.',
  });
});

test('returns null for an empty recipe cache', async () => {
  await expect(searchCachedRecipes('chicken')).resolves.toBeNull();
});

test('searches cached recipes by name, category, and area', async () => {
  await cacheRecipeDetails(chickenMeal);

  await expect(searchCachedRecipes('teriyaki')).resolves.toEqual([chickenMeal]);
  await expect(searchCachedRecipes('chicken')).resolves.toEqual([chickenMeal]);
  await expect(searchCachedRecipes('japanese')).resolves.toEqual([chickenMeal]);
});

test('category filtering caches and retrieves unique recipes', async () => {
  await cacheCategoryResults('Chicken', [chickenMeal]);
  await cacheCategoryResults('Chicken', [chickenMeal]);

  await expect(getCachedCategory('Chicken')).resolves.toEqual([chickenMeal]);
});

test('removes corrupted recipe cache safely', async () => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValueOnce('{invalid');
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

  await expect(searchCachedRecipes('chicken')).resolves.toBeNull();

  expect(AsyncStorage.removeItem).toHaveBeenCalled();
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});
