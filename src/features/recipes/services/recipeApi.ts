import { baseApi } from '../../../services/baseApi';
import type {
  CategoryResponse,
  MealDetailsResponse,
  MealSearchResponse,
} from '../../../types/recipe';

export const recipeApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    searchMeals: builder.query<MealSearchResponse, string>({
      query: mealName => `search.php?s=${encodeURIComponent(mealName)}`,
    }),
    getMealCategories: builder.query<CategoryResponse, void>({
      query: () => 'categories.php',
    }),
    filterMealsByCategory: builder.query<MealSearchResponse, string>({
      query: category => `filter.php?c=${encodeURIComponent(category)}`,
    }),
    getMealDetails: builder.query<MealDetailsResponse, string>({
      query: mealId => `lookup.php?i=${encodeURIComponent(mealId)}`,
    }),
    getRandomMeal: builder.query<MealDetailsResponse, void>({
      query: () => 'random.php',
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
