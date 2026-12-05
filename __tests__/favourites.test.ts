import { configureStore } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addFavourite,
  hydrateFavourites,
  removeFavourite,
  toggleFavourite,
} from '../src/features/favourites/favouritesSlice';
import favouritesReducer from '../src/features/favourites/favouritesSlice';
import {
  loadFavourites,
  saveFavourites,
} from '../src/features/favourites/services/favouritesStorage';
import type { Recipe } from '../src/types/recipe';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

const favourite: Recipe = {
  id: '52772',
  title: 'Teriyaki Chicken Casserole',
  imageUrl: 'https://example.com/meal.jpg',
  category: 'Chicken',
  area: 'Japanese',
};

function createStore() {
  return configureStore({ reducer: { favourites: favouritesReducer } });
}

beforeEach(() => {
  jest.clearAllMocks();
});

test('adds a favourite once and removes it by recipe ID', () => {
  const store = createStore();

  store.dispatch(addFavourite(favourite));
  store.dispatch(addFavourite(favourite));
  expect(store.getState().favourites.items).toEqual([favourite]);

  store.dispatch(removeFavourite(favourite.id));
  expect(store.getState().favourites.items).toEqual([]);
});

test('toggles a favourite on and off', () => {
  const store = createStore();

  store.dispatch(toggleFavourite(favourite));
  expect(store.getState().favourites.items).toEqual([favourite]);
  store.dispatch(toggleFavourite(favourite));
  expect(store.getState().favourites.items).toEqual([]);
});

test('restores favourites from storage and completes hydration', async () => {
  jest
    .mocked(AsyncStorage.getItem)
    .mockResolvedValue(JSON.stringify([favourite]));
  const store = createStore();

  await store.dispatch(hydrateFavourites('user-1'));

  expect(store.getState().favourites).toMatchObject({
    items: [favourite],
    ownerId: 'user-1',
    isHydrated: true,
  });
  expect(AsyncStorage.getItem).toHaveBeenCalledWith(
    '@cravio/favourites/user-1',
  );
});

test('treats empty storage as an empty hydrated favourites list', async () => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValue(null);
  const store = createStore();

  await store.dispatch(hydrateFavourites('user-1'));

  expect(store.getState().favourites.items).toEqual([]);
  expect(store.getState().favourites.isHydrated).toBe(true);
});

test('saves only the favourites under the active user key', async () => {
  jest.mocked(AsyncStorage.setItem).mockResolvedValue(undefined);

  await saveFavourites('user-1', [favourite]);

  expect(AsyncStorage.setItem).toHaveBeenCalledWith(
    '@cravio/favourites/user-1',
    JSON.stringify([favourite]),
  );
});

test('removes invalid stored JSON safely', async () => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValue('{invalid json');
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

  await expect(loadFavourites('user-1')).resolves.toEqual([]);

  expect(AsyncStorage.removeItem).toHaveBeenCalledWith(
    '@cravio/favourites/user-1',
  );
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});

test('does not treat a storage read error as an empty saved list', async () => {
  jest.mocked(AsyncStorage.getItem).mockRejectedValue(new Error('unavailable'));
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  const store = createStore();

  await store.dispatch(hydrateFavourites('user-1'));

  expect(store.getState().favourites).toMatchObject({
    items: [],
    isHydrated: true,
    hasStorageError: true,
  });
  warn.mockRestore();
});
