import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Recipe } from '../../../types/recipe';

function getStorageKey(userId: string): string {
  return `@cravio/favourites/${userId}`;
}

const pendingWrites = new Map<string, Promise<void>>();

function isRecipe(value: unknown): value is Recipe {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const recipe = value as Record<string, unknown>;
  return (
    typeof recipe.id === 'string' &&
    recipe.id.length > 0 &&
    typeof recipe.title === 'string' &&
    (recipe.imageUrl === undefined || typeof recipe.imageUrl === 'string') &&
    (recipe.category === undefined || typeof recipe.category === 'string') &&
    (recipe.area === undefined || typeof recipe.area === 'string')
  );
}

export async function loadFavourites(userId: string): Promise<Recipe[]> {
  const key = getStorageKey(userId);
  let storedValue: string | null;

  try {
    storedValue = await AsyncStorage.getItem(key);
  } catch (error) {
    console.warn('Unable to read saved favourites.', error);
    throw error;
  }

  if (storedValue === null) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(storedValue);
    if (!Array.isArray(parsed)) {
      throw new Error('Saved favourites must be an array.');
    }

    const uniqueRecipes = new Map<string, Recipe>();
    for (const candidate of parsed) {
      if (isRecipe(candidate)) {
        uniqueRecipes.set(candidate.id, {
          id: candidate.id,
          title: candidate.title,
          ...(candidate.imageUrl ? { imageUrl: candidate.imageUrl } : {}),
          ...(candidate.category ? { category: candidate.category } : {}),
          ...(candidate.area ? { area: candidate.area } : {}),
        });
      }
    }
    return Array.from(uniqueRecipes.values());
  } catch (error) {
    console.warn('Saved favourites data is invalid and will be removed.', error);
    try {
      await AsyncStorage.removeItem(key);
    } catch (removeError) {
      console.warn('Unable to remove invalid saved favourites.', removeError);
    }
    return [];
  }
}

export async function saveFavourites(
  userId: string,
  recipes: Recipe[],
): Promise<void> {
  const key = getStorageKey(userId);
  const previousWrite = pendingWrites.get(key) ?? Promise.resolve();
  const currentWrite = previousWrite.then(async () => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(recipes));
    } catch (error) {
      console.warn('Unable to save favourites.', error);
    }
  });
  pendingWrites.set(key, currentWrite);

  await currentWrite;
  if (pendingWrites.get(key) === currentWrite) {
    pendingWrites.delete(key);
  }
}
