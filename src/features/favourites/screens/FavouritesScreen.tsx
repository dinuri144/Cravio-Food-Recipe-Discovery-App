import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../../../app/store/hooks';
import {
  EmptyState,
  LoadingView,
  RecipeCard,
} from '../../recipes/components/RecipeComponents';
import type { MainTabScreenProps } from '../../../navigation/types';
import { theme } from '../../../theme/theme';
import type { Meal } from '../../../types/recipe';
import { OfflineIndicator } from '../../network/components/OfflineIndicator';

type Props = MainTabScreenProps<'Favourites'>;

export const FavouritesScreen: React.FC<Props> = ({ navigation }) => {
  const recipes = useAppSelector(state => state.favourites.items);
  const isHydrated = useAppSelector(state => state.favourites.isHydrated);
  const hasStorageError = useAppSelector(
    state => state.favourites.hasStorageError,
  );

  const meals: Meal[] = recipes.map(recipe => ({
    idMeal: recipe.id,
    strMeal: recipe.title,
    strMealThumb: recipe.imageUrl ?? '',
    strCategory: recipe.category,
    strArea: recipe.area,
  }));

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <OfflineIndicator />
      <View style={styles.header}>
        <Text style={styles.title}>Favourites</Text>
        <Text style={styles.description}>
          Your saved recipes, all in one place.
        </Text>
      </View>
      {!isHydrated ? (
        <View style={styles.stateContainer}>
          <LoadingView message="Loading your favourites..." />
        </View>
      ) : hasStorageError ? (
        <View style={styles.emptyContainer}>
          <EmptyState message="Your favourites could not be loaded. Please restart the app and try again." />
        </View>
      ) : recipes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <EmptyState message="No favourites yet. Save a recipe with the heart to find it here." />
        </View>
      ) : (
        <FlatList
          data={meals}
          keyExtractor={meal => meal.idMeal}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <RecipeCard
              meal={item}
              onPress={() =>
                navigation.navigate('RecipeDetails', {
                  recipeId: item.idMeal,
                })
              }
              style={styles.recipeCard}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  title: {
    color: theme.colors.darkGreen,
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
  },
  description: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.md,
    lineHeight: theme.typography.lineHeight.body,
    marginTop: theme.spacing.sm,
  },
  stateContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  listContent: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  row: {
    justifyContent: 'space-between',
  },
  recipeCard: {
    marginBottom: theme.spacing.md,
    marginRight: 0,
    width: '48%',
  },
});
