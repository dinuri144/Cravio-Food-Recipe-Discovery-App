import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { useAppSelector } from '../../../app/store/hooks';
import {
  CategoryChip,
  EmptyState,
  ErrorView,
  FeaturedRecipeCard,
  LoadingView,
  RecipeCard,
  SearchBar,
  SectionHeader,
} from '../../recipes/components/RecipeComponents';
import {
  useFilterMealsByCategoryQuery,
  useGetMealCategoriesQuery,
  useGetRandomMealQuery,
  useSearchMealsQuery,
} from '../../recipes/services/recipeApi';
import type { MainTabScreenProps } from '../../../navigation/types';
import { theme } from '../../../theme/theme';
import type { Meal } from '../../../types/recipe';
import { OfflineIndicator } from '../../network/components/OfflineIndicator';
import { useConnectivity } from '../../network/useConnectivity';

type Props = MainTabScreenProps<'Home'>;

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    if ('error' in error && typeof error.error === 'string') {
      return error.error;
    }
    if ('message' in error && typeof error.message === 'string') {
      return error.message;
    }
    if ('data' in error && typeof error.data === 'string') {
      return error.data;
    }
  }
  return 'Please check your connection and try again.';
}

export const HomeTabScreen: React.FC<Props> = ({ navigation }) => {
  const firstName = useAppSelector(state => state.auth.user?.firstName);
  const { status } = useConnectivity();
  const isOffline = status === 'offline';
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchText]);

  const searchIsActive = searchText.trim().length > 0;
  const searchIsReady =
    searchIsActive && debouncedSearch === searchText.trim();
  const {
    data: searchResponse,
    error: searchError,
    isFetching: isSearchFetching,
    refetch: refetchSearch,
  } = useSearchMealsQuery(debouncedSearch, {
    skip: !debouncedSearch,
  });
  const {
    data: categoriesResponse,
    error: categoriesError,
    isLoading: isCategoriesLoading,
    refetch: refetchCategories,
  } = useGetMealCategoriesQuery();
  const {
    data: randomResponse,
    error: randomError,
    isLoading: isRandomLoading,
    refetch: refetchRandom,
  } = useGetRandomMealQuery();
  const categoryForDiscovery =
    selectedCategory ?? categoriesResponse?.categories?.[0]?.strCategory ?? '';
  const {
    data: categoryResponse,
    error: categoryError,
    isFetching: isCategoryFetching,
    refetch: refetchCategory,
  } = useFilterMealsByCategoryQuery(categoryForDiscovery, {
    skip: searchIsActive || !categoryForDiscovery,
  });

  const meals = useMemo((): Meal[] => {
    const foundMeals = searchIsActive
      ? searchIsReady
        ? searchResponse?.meals
        : undefined
      : categoryResponse?.meals;
    return foundMeals ?? [];
  }, [
    categoryResponse?.meals,
    searchIsActive,
    searchIsReady,
    searchResponse?.meals,
  ]);
  const featuredMeal = randomResponse?.meals?.[0];
  const categories = categoriesResponse?.categories ?? [];

  const openRecipe = (meal: Meal) => {
    navigation.navigate('RecipeDetails', { recipeId: meal.idMeal });
  };

  const retryMeals = () => {
    if (searchIsActive) {
      refetchSearch();
      return;
    }
    refetchCategory();
  };

  const mealsError = searchIsActive
    ? searchIsReady
      ? searchError
      : undefined
    : categoryError;
  const isMealsLoading = searchIsActive
    ? !searchIsReady || isSearchFetching
    : isCategoryFetching;

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <OfflineIndicator />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>Cravio</Text>
            <Text style={styles.greeting}>
              {firstName ? `Good food, ${firstName}` : 'Find your next favorite'}
            </Text>
          </View>
          <Pressable
            accessibilityLabel="Open profile"
            accessibilityRole="button"
            onPress={() => navigation.navigate('Profile')}
            style={styles.profileButton}
          >
            <Feather name="user" size={21} color={theme.colors.primary} />
          </Pressable>
        </View>

        <SearchBar value={searchText} onChangeText={setSearchText} />

        <View style={styles.categoriesSection}>
          <SectionHeader title="Categories" />
          {isCategoriesLoading ? (
            <LoadingView message="Loading categories..." />
          ) : categoriesError ? (
            <ErrorView
              message={getErrorMessage(categoriesError)}
              onRetry={refetchCategories}
            />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}
            >
              <CategoryChip
                label="All"
                selected={selectedCategory === null}
                onPress={() => setSelectedCategory(null)}
              />
              {categories.map(category => (
                <CategoryChip
                  key={category.idCategory}
                  label={category.strCategory}
                  selected={selectedCategory === category.strCategory}
                  onPress={() => setSelectedCategory(category.strCategory)}
                />
              ))}
            </ScrollView>
          )}
        </View>

        {!searchIsActive ? (
          <View style={styles.featuredSection}>
            <SectionHeader title="Featured today" />
            {isRandomLoading ? (
              <LoadingView message="Picking a featured recipe..." />
            ) : randomError ? (
              <ErrorView
                message={getErrorMessage(randomError)}
                onRetry={refetchRandom}
              />
            ) : featuredMeal ? (
              <FeaturedRecipeCard
                meal={featuredMeal}
                onPress={() => openRecipe(featuredMeal)}
              />
            ) : (
              <EmptyState
                message={
                  isOffline
                    ? 'No cached featured recipe is available yet.'
                    : 'No featured recipe is available right now.'
                }
              />
            )}
          </View>
        ) : null}

        <View style={styles.discoverSection}>
          <SectionHeader
            title={searchIsActive ? 'Search results' : 'Discover recipes'}
          />
          {mealsError ? (
            <ErrorView
              message={getErrorMessage(mealsError)}
              onRetry={retryMeals}
            />
          ) : isMealsLoading || (!searchIsActive && isCategoriesLoading) ? (
            <LoadingView
              message={
                searchIsActive ? 'Searching recipes...' : 'Loading recipes...'
              }
            />
          ) : meals.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recipeList}
            >
              {meals.map(meal => (
                <RecipeCard
                  key={meal.idMeal}
                  meal={meal}
                  category={searchIsActive ? undefined : categoryForDiscovery}
                  onPress={() => openRecipe(meal)}
                />
              ))}
            </ScrollView>
          ) : (
            <EmptyState
              message={
                searchIsActive
                  ? searchIsReady
                    ? isOffline
                      ? `No cached recipes match “${searchText.trim()}”.`
                      : `No recipes found for “${searchText.trim()}”. Try another search.`
                    : 'Searching for recipes...'
                  : isOffline
                    ? 'No cached recipes are available for this category yet.'
                    : 'No recipes are available in this category right now.'
              }
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  content: {
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.lg,
  },
  brand: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    letterSpacing: 0.3,
  },
  greeting: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    marginTop: theme.spacing.xs,
  },
  profileButton: {
    alignItems: 'center',
    backgroundColor: theme.colors.softSurface,
    borderRadius: theme.borderRadius.full,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  categoriesSection: {
    marginTop: theme.spacing.lg,
  },
  categoryList: {
    paddingRight: theme.spacing.md,
  },
  featuredSection: {
    marginTop: theme.spacing.xl,
  },
  discoverSection: {
    marginTop: theme.spacing.xl,
  },
  recipeList: {
    paddingBottom: theme.spacing.sm,
    paddingRight: theme.spacing.md,
  },
});
