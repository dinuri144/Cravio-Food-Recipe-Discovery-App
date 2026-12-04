import {
  extractMealIngredients,
  type Meal,
} from '../src/types/recipe';

test('extracts ingredient measurements and excludes empty ingredient fields', () => {
  const meal: Meal = {
    idMeal: '1',
    strMeal: 'Test meal',
    strMealThumb: '',
    strIngredient1: ' Tomato ',
    strMeasure1: ' 2 cups ',
    strIngredient2: 'Salt',
    strMeasure2: ' ',
    strIngredient3: ' ',
    strMeasure3: '1 tsp',
    strIngredient20: 'Pepper',
    strMeasure20: null,
  };

  expect(extractMealIngredients(meal)).toEqual([
    { name: 'Tomato', measurement: '2 cups' },
    { name: 'Salt' },
    { name: 'Pepper' },
  ]);
});
