import { baseApi } from '../../../services/baseApi';
import type {
  CategoryResponse,
  MealDetailsResponse,
  MealSearchResponse,
} from '../../../types/recipe';
import type { RootState } from '../../../app/store/store';
import {
  cacheCategories,
  cacheCategoryResults,
  cacheRandomMeal,
  cacheRecipeDetails,
  cacheSearchResults,
  getCachedCategories,
  getCachedCategory,
  getCachedRandomMeal,
  getCachedRecipeDetails,
  searchCachedRecipes,
} from './recipeCache';
import { fetchOnlineOrCached } from './offlineQuery';

export const recipeApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    searchMeals: builder.query<MealSearchResponse, string>({
      queryFn: (mealName, { getState }, _extra, baseQuery) =>
        fetchOnlineOrCached(
          `search.php?s=${encodeURIComponent(mealName)}`,
          (getState() as RootState).connectivity.status === 'offline',
          baseQuery,
          async () => {
            const meals = await searchCachedRecipes(mealName);
            return meals === null ? null : { meals };
          },
          async (response: MealSearchResponse) =>
            cacheSearchResults(mealName, response.meals),
          { meals: null },
        ),
    }),
    getMealCategories: builder.query<CategoryResponse, void>({
      queryFn: (_arg, { getState }, _extra, baseQuery) =>
        fetchOnlineOrCached(
          'categories.php',
          (getState() as RootState).connectivity.status === 'offline',
          baseQuery,
          async () => {
            const categories = await getCachedCategories();
            return categories === null ? null : { categories };
          },
          async (response: CategoryResponse) =>
            cacheCategories(response.categories),
          { categories: null },
        ),
    }),
    filterMealsByCategory: builder.query<MealSearchResponse, string>({
      queryFn: (category, { getState }, _extra, baseQuery) =>
        fetchOnlineOrCached(
          `filter.php?c=${encodeURIComponent(category)}`,
          (getState() as RootState).connectivity.status === 'offline',
          baseQuery,
          async () => {
            const meals = await getCachedCategory(category);
            return meals === null ? null : { meals };
          },
          async (response: MealSearchResponse) =>
            cacheCategoryResults(category, response.meals),
          { meals: null },
        ),
    }),
    getMealDetails: builder.query<MealDetailsResponse, string>({
      queryFn: async (mealId, { getState }, _extra, baseQuery) => {
        const offline =
          (getState() as RootState).connectivity.status === 'offline';
        if (offline) {
          const cachedMeal = await getCachedRecipeDetails(mealId);
          return cachedMeal
            ? { data: { meals: [cachedMeal] } }
            : {
                error: {
                  status: 'CUSTOM_ERROR',
                  error: 'Recipe is not available offline yet.',
                },
              };
        }

        const result = await baseQuery(
          `lookup.php?i=${encodeURIComponent(mealId)}`,
        );
        if ('data' in result) {
          const response = result.data as MealDetailsResponse;
          const meal = response.meals?.[0];
          if (meal) {
            await cacheRecipeDetails(meal);
          }
          return { data: response };
        }

        const cachedMeal = await getCachedRecipeDetails(mealId);
        return cachedMeal
          ? { data: { meals: [cachedMeal] } }
          : { error: result.error };
      },
    }),
    getRandomMeal: builder.query<MealDetailsResponse, void>({
      queryFn: (_arg, { getState }, _extra, baseQuery) =>
        fetchOnlineOrCached(
          'random.php',
          (getState() as RootState).connectivity.status === 'offline',
          baseQuery,
          async () => {
            const meal = await getCachedRandomMeal();
            return meal ? { meals: [meal] } : null;
          },
          async (response: MealDetailsResponse) =>
            cacheRandomMeal(response.meals?.[0] ?? null),
          { meals: null },
        ),
    }),
  }),
  overrideExisting: false,
});

export const {
  useSearchMealsQuery,
  useGetMealCategoriesQuery,
  useFilterMealsByCategoryQuery,
  useGetMealDetailsQuery,
  useGetRandomMealQuery,
} = recipeApi;
