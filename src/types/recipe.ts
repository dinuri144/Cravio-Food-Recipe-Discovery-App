export type MealFieldIndex =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20;

type MealIngredientFields = {
  [Index in MealFieldIndex as `strIngredient${Index}`]?: string | null;
};

type MealMeasurementFields = {
  [Index in MealFieldIndex as `strMeasure${Index}`]?: string | null;
};

const MEAL_FIELD_INDICES: MealFieldIndex[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
];

export interface Meal extends MealIngredientFields, MealMeasurementFields {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory?: string | null;
  strArea?: string | null;
  strInstructions?: string | null;
  strTags?: string | null;
  strYoutube?: string | null;
  strSource?: string | null;
}

export interface MealCategory {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

export interface MealSearchResponse {
  meals: Meal[] | null;
}

export interface CategoryResponse {
  categories: MealCategory[] | null;
}

export interface MealDetailsResponse {
  meals: Meal[] | null;
}

export interface Recipe {
  id: string;
  title: string;
  imageUrl?: string;
  category?: string;
  area?: string;
}

export function toRecipe(meal: Meal, category?: string): Recipe {
  return {
    id: meal.idMeal,
    title: meal.strMeal,
    imageUrl: meal.strMealThumb,
    ...(meal.strCategory || category
      ? { category: meal.strCategory || category }
      : {}),
    ...(meal.strArea ? { area: meal.strArea } : {}),
  };
}

export interface MealIngredient {
  name: string;
  measurement?: string;
}

export function extractMealIngredients(meal: Meal): MealIngredient[] {
  const ingredients: MealIngredient[] = [];

  for (const fieldIndex of MEAL_FIELD_INDICES) {
    const name = meal[`strIngredient${fieldIndex}`]?.trim();

    if (!name) {
      continue;
    }

    const measurement = meal[`strMeasure${fieldIndex}`]?.trim();
    ingredients.push({
      name,
      ...(measurement ? { measurement } : {}),
    });
  }

  return ingredients;
}
