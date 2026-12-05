import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  Meal,
  MealCategory,
  MealSearchResponse,
} from '../../../types/recipe';

const STORAGE_KEY = '@cravio/recipe-cache/v1';
const CACHE_VERSION = 1;
const MAX_RECIPES = 400;
const MAX_QUERY_KEYS = 60;

interface RecipeCache {
  version: number;
  recipes: Record<string, Meal>;
  details: Record<string, Meal>;
  searches: Record<string, string[]>;
  categories: Record<string, string[]>;
  categoryList: MealCategory[];
  randomMealId: string | null;
}

interface CacheReadResult {
  cache: RecipeCache | null;
}

function emptyCache(): RecipeCache {
  return {
    version: CACHE_VERSION,
    recipes: {},
    details: {},
    searches: {},
    categories: {},
    categoryList: [],
    randomMealId: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readOptionalString(
  source: Record<string, unknown>,
  key: string,
): string | null | undefined {
  const value = source[key];
  return typeof value === 'string' || value === null ? value : undefined;
}

function toCachedMeal(value: unknown): Meal | null {
  if (
    !isRecord(value) ||
    typeof value.idMeal !== 'string' ||
    !value.idMeal ||
    typeof value.strMeal !== 'string' ||
    typeof value.strMealThumb !== 'string'
  ) {
    return null;
  }

  const meal: Meal = {
    idMeal: value.idMeal,
    strMeal: value.strMeal,
    strMealThumb: value.strMealThumb,
  };
  const optionalFields = [
    'strCategory',
    'strArea',
    'strInstructions',
    'strTags',
    'strYoutube',
    'strSource',
  ] as const;

  for (const field of optionalFields) {
    const fieldValue = readOptionalString(value, field);
    if (fieldValue !== undefined) {
      meal[field] = fieldValue;
    }
  }

  for (let index = 1; index <= 20; index += 1) {
    for (const prefix of ['strIngredient', 'strMeasure']) {
      const field = `${prefix}${index}`;
      const fieldValue = readOptionalString(value, field);
      if (fieldValue !== undefined) {
        (meal as unknown as Record<string, unknown>)[field] = fieldValue;
      }
    }
  }

  return meal;
}

function readIdIndex(value: unknown): Record<string, string[]> {
  if (!isRecord(value)) {
    return {};
  }

  const result: Record<string, string[]> = {};
  for (const [key, ids] of Object.entries(value)) {
    if (Array.isArray(ids)) {
      result[key] = ids
        .filter((id): id is string => typeof id === 'string')
        .slice(-MAX_RECIPES);
    }
  }
  return result;
}

function decodeCache(value: unknown): RecipeCache {
  if (
    !isRecord(value) ||
    value.version !== CACHE_VERSION ||
    !isRecord(value.recipes)
  ) {
    throw new Error('Recipe cache has an unsupported structure.');
  }

  const cache = emptyCache();
  for (const [id, valueMeal] of Object.entries(value.recipes)) {
    const meal = toCachedMeal(valueMeal);
    if (meal && meal.idMeal === id) {
      cache.recipes[id] = meal;
    }
  }
  if (isRecord(value.details)) {
    for (const [id, valueMeal] of Object.entries(value.details)) {
      const meal = toCachedMeal(valueMeal);
      if (meal && meal.idMeal === id) {
        cache.details[id] = meal;
      }
    }
  }
  cache.searches = readIdIndex(value.searches);
  cache.categories = readIdIndex(value.categories);
  if (Array.isArray(value.categoryList)) {
    cache.categoryList = value.categoryList.filter(
      (category): category is MealCategory =>
        isRecord(category) &&
        typeof category.idCategory === 'string' &&
        typeof category.strCategory === 'string' &&
        typeof category.strCategoryThumb === 'string' &&
        typeof category.strCategoryDescription === 'string',
    );
  }
  cache.randomMealId =
    typeof value.randomMealId === 'string' ? value.randomMealId : null;
  return cache;
}

async function readCache(): Promise<CacheReadResult> {
  let serialized: string | null;
  try {
    serialized = await AsyncStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.warn('Unable to read the recipe cache.', error);
    return { cache: null };
  }

  if (serialized === null) {
    return { cache: emptyCache() };
  }

  try {
    return { cache: decodeCache(JSON.parse(serialized) as unknown) };
  } catch (error) {
    console.warn('Recipe cache is invalid and will be removed.', error);
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (removeError) {
      console.warn('Unable to remove the invalid recipe cache.', removeError);
    }
    return { cache: emptyCache() };
  }
}

function mergeMeal(cache: RecipeCache, mealValue: unknown): Meal | null {
  const meal = toCachedMeal(mealValue);
  if (!meal) {
    return null;
  }

  const merged: Meal = {
    ...(cache.recipes[meal.idMeal] ?? {}),
    ...meal,
  };
  cache.recipes[meal.idMeal] = merged;
  return merged;
}

function pruneCache(cache: RecipeCache): void {
  const recipeIds = Object.keys(cache.recipes);
  const expiredIds = recipeIds.slice(0, Math.max(0, recipeIds.length - MAX_RECIPES));
  for (const id of expiredIds) {
    delete cache.recipes[id];
    delete cache.details[id];
  }

  const activeIds = new Set(Object.keys(cache.recipes));
  for (const index of [cache.searches, cache.categories]) {
    const keys = Object.keys(index);
    for (const key of keys.slice(0, Math.max(0, keys.length - MAX_QUERY_KEYS))) {
      delete index[key];
    }
    for (const key of Object.keys(index)) {
      index[key] = index[key].filter(id => activeIds.has(id));
    }
  }
}

const pendingWrites = new Map<string, Promise<void>>();

async function updateCache(
  update: (cache: RecipeCache) => void,
): Promise<void> {
  const previousWrite = pendingWrites.get(STORAGE_KEY) ?? Promise.resolve();
  const currentWrite = previousWrite.then(async () => {
    const result = await readCache();
    if (!result.cache) {
      return;
    }

    update(result.cache);
    pruneCache(result.cache);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(result.cache));
    } catch (error) {
      console.warn('Unable to write the recipe cache.', error);
    }
  });
  pendingWrites.set(STORAGE_KEY, currentWrite);

  await currentWrite;
  if (pendingWrites.get(STORAGE_KEY) === currentWrite) {
    pendingWrites.delete(STORAGE_KEY);
  }
}

async function getCache(): Promise<RecipeCache | null> {
  return (await readCache()).cache;
}

export async function cacheSearchResults(
  query: string,
  meals: Meal[] | null,
): Promise<void> {
  const key = query.trim().toLocaleLowerCase();
  await updateCache(cache => {
    const ids: string[] = [];
    for (const meal of meals ?? []) {
      const cached = mergeMeal(cache, meal);
      if (cached) {
        ids.push(cached.idMeal);
      }
    }
    cache.searches[key] = Array.from(new Set(ids));
  });
}

export async function searchCachedRecipes(
  query: string,
): Promise<Meal[] | null> {
  const cache = await getCache();
  if (!cache) {
    return null;
  }

  const recipes = Object.values(cache.recipes);
  if (recipes.length === 0) {
    return null;
  }

  const term = query.trim().toLocaleLowerCase();
  return recipes.filter(meal =>
    [meal.strMeal, meal.strCategory, meal.strArea]
      .filter((field): field is string => typeof field === 'string')
      .some(field => field.toLocaleLowerCase().includes(term)),
  );
}

export async function cacheCategoryResults(
  category: string,
  meals: Meal[] | null,
): Promise<void> {
  await updateCache(cache => {
    const ids: string[] = [];
    for (const meal of meals ?? []) {
      const normalizedMeal = {
        ...meal,
        strCategory: meal.strCategory || category,
      };
      const cached = mergeMeal(cache, normalizedMeal);
      if (cached) {
        ids.push(cached.idMeal);
      }
    }
    cache.categories[category] = Array.from(new Set(ids));
  });
}

export async function getCachedCategory(
  category: string,
): Promise<Meal[] | null> {
  const cache = await getCache();
  if (!cache) {
    return null;
  }
  const indexedIds = cache.categories[category];
  if (indexedIds) {
    return indexedIds
      .map(id => cache.recipes[id])
      .filter((meal): meal is Meal => Boolean(meal));
  }

  const recipes = Object.values(cache.recipes);
  if (recipes.length === 0) {
    return null;
  }
  return recipes.filter(
    meal => meal.strCategory?.toLocaleLowerCase() === category.toLocaleLowerCase(),
  );
}

export async function cacheRecipeDetails(meal: Meal): Promise<void> {
  await updateCache(cache => {
    const merged = mergeMeal(cache, meal);
    if (merged) {
      cache.details[merged.idMeal] = merged;
    }
  });
}

export async function getCachedRecipeDetails(
  recipeId: string,
): Promise<Meal | null> {
  const cache = await getCache();
  return cache?.details[recipeId] ?? null;
}

export async function cacheCategories(
  categories: MealCategory[] | null,
): Promise<void> {
  await updateCache(cache => {
    cache.categoryList = categories ?? [];
  });
}

export async function getCachedCategories(): Promise<MealCategory[] | null> {
  const cache = await getCache();
  return cache && cache.categoryList.length > 0 ? cache.categoryList : null;
}

export async function cacheRandomMeal(meal: Meal | null): Promise<void> {
  if (!meal) {
    return;
  }
  await updateCache(cache => {
    const merged = mergeMeal(cache, meal);
    if (merged) {
      cache.details[merged.idMeal] = merged;
      cache.randomMealId = merged.idMeal;
    }
  });
}

export async function getCachedRandomMeal(): Promise<Meal | null> {
  const cache = await getCache();
  return cache?.randomMealId
    ? cache.details[cache.randomMealId] ?? null
    : null;
}

export function asSearchResponse(meals: Meal[] | null): MealSearchResponse {
  return { meals };
}
