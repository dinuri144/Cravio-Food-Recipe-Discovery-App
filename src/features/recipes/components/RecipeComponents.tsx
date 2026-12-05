import React, { useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { toRecipe, type Meal } from '../../../types/recipe';
import { theme } from '../../../theme/theme';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';

interface RecipeImageProps {
  uri?: string | null;
  style: StyleProp<ImageStyle>;
}

export const RecipeImage: React.FC<RecipeImageProps> = ({ uri, style }) => {
  const [hasError, setHasError] = useState(false);

  if (!uri || hasError) {
    return (
      <View style={[style, styles.imageFallback]}>
        <Feather name="image" size={28} color={theme.colors.textSecondary} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={style}
      resizeMode="cover"
      onError={() => setHasError(true)}
    />
  );
};

interface SectionHeaderProps {
  title: string;
  action?: string;
  onAction?: () => void;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  action,
  onAction,
}) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {action && onAction ? (
      <Pressable onPress={onAction} accessibilityRole="button">
        <Text style={styles.sectionAction}>{action}</Text>
      </Pressable>
    ) : null}
  </View>
);

interface SearchBarProps {
  value: string;
  onChangeText: (value: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
}) => (
  <View style={styles.searchBar}>
    <Feather name="search" size={20} color={theme.colors.textSecondary} />
    <TextInput
      accessibilityLabel="Search recipes"
      placeholder="Search recipes..."
      placeholderTextColor={theme.colors.textSecondary}
      value={value}
      onChangeText={onChangeText}
      returnKeyType="search"
      onSubmitEditing={Keyboard.dismiss}
      style={styles.searchInput}
    />
    {value.length > 0 ? (
      <Pressable
        accessibilityLabel="Clear search"
        accessibilityRole="button"
        hitSlop={10}
        onPress={() => onChangeText('')}
      >
        <Feather name="x-circle" size={19} color={theme.colors.textSecondary} />
      </Pressable>
    ) : null}
  </View>
);

interface CategoryChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export const CategoryChip: React.FC<CategoryChipProps> = ({
  label,
  selected,
  onPress,
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected }}
    onPress={onPress}
    style={[styles.categoryChip, selected && styles.categoryChipSelected]}
  >
    <Text
      style={[
        styles.categoryLabel,
        selected && styles.categoryLabelSelected,
      ]}
    >
      {label}
    </Text>
  </Pressable>
);

interface RecipeCardProps {
  meal: Meal;
  onPress: () => void;
  category?: string;
  style?: StyleProp<ViewStyle>;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  meal,
  onPress,
  category,
  style,
}) => {
  const favourite = toRecipe(meal, category);

  return (
    <View style={[styles.recipeCard, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${meal.strMeal}`}
        onPress={onPress}
      >
        <RecipeImage uri={meal.strMealThumb} style={styles.recipeImage} />
        <Text numberOfLines={2} style={styles.recipeName}>
          {meal.strMeal}
        </Text>
        {meal.strCategory || category ? (
          <Text numberOfLines={1} style={styles.recipeCategory}>
            {meal.strCategory || category}
          </Text>
        ) : null}
        {meal.strArea ? (
          <Text numberOfLines={1} style={styles.recipeCategory}>
            {meal.strArea}
          </Text>
        ) : null}
      </Pressable>
      <View style={styles.favouriteButton}>
        <FavouriteButton recipe={favourite} />
      </View>
    </View>
  );
};

interface FeaturedRecipeCardProps {
  meal: Meal;
  onPress: () => void;
}

export const FeaturedRecipeCard: React.FC<FeaturedRecipeCardProps> = ({
  meal,
  onPress,
}) => (
  <View style={styles.featuredCard}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open featured recipe ${meal.strMeal}`}
      onPress={onPress}
    >
      <RecipeImage uri={meal.strMealThumb} style={styles.featuredImage} />
      <View style={styles.featuredDetails}>
        <View style={styles.featuredText}>
          <Text style={styles.featuredEyebrow}>
            {meal.strCategory || 'TODAY’S PICK'}
          </Text>
          <Text numberOfLines={2} style={styles.featuredTitle}>
            {meal.strMeal}
          </Text>
        </View>
        <View style={styles.featuredArrow}>
          <Feather
            name="arrow-up-right"
            size={20}
            color={theme.colors.darkGreen}
          />
        </View>
      </View>
    </Pressable>
    <View style={styles.featuredFavouriteButton}>
      <FavouriteButton recipe={toRecipe(meal)} />
    </View>
  </View>
);

export const IngredientItem: React.FC<{ name: string; measurement?: string }> = ({
  name,
  measurement,
}) => (
  <View style={styles.ingredientItem}>
    <View style={styles.ingredientDot} />
    <Text style={styles.ingredientName}>{name}</Text>
    {measurement ? (
      <Text style={styles.ingredientMeasurement}>{measurement}</Text>
    ) : null}
  </View>
);

export const LoadingView: React.FC<{ message?: string }> = ({
  message = 'Finding something delicious...',
}) => (
  <View style={styles.stateContainer} accessibilityLiveRegion="polite">
    <ActivityIndicator size="small" color={theme.colors.primary} />
    <Text style={styles.stateMessage}>{message}</Text>
  </View>
);

interface ErrorViewProps {
  message: string;
  onRetry: () => void;
}

export const ErrorView: React.FC<ErrorViewProps> = ({ message, onRetry }) => (
  <View style={styles.stateContainer}>
    <Feather name="cloud-off" size={24} color={theme.colors.error} />
    <Text style={styles.stateTitle}>Couldn’t load recipes</Text>
    <Text style={styles.stateMessage}>{message}</Text>
    <Pressable
      accessibilityRole="button"
      onPress={onRetry}
      style={styles.retryButton}
    >
      <Text style={styles.retryLabel}>Try again</Text>
    </Pressable>
  </View>
);

export const EmptyState: React.FC<{ message: string }> = ({ message }) => (
  <View style={styles.emptyState}>
    <Feather name="coffee" size={24} color={theme.colors.primary} />
    <Text style={styles.stateMessage}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.softBackground,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
  },
  sectionAction: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  searchBar: {
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 54,
    paddingHorizontal: theme.spacing.md,
  },
  searchInput: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.fontSize.md,
    marginHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  categoryChip: {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    marginRight: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  categoryChipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryLabel: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.medium,
  },
  categoryLabelSelected: {
    color: theme.colors.white,
  },
  recipeCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    elevation: 2,
    marginRight: theme.spacing.md,
    padding: theme.spacing.sm,
    shadowColor: theme.colors.darkGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    width: 190,
  },
  recipeImage: {
    borderRadius: theme.borderRadius.sm,
    height: 132,
    width: '100%',
  },
  favouriteButton: {
    position: 'absolute',
    right: theme.spacing.sm,
    top: theme.spacing.sm,
  },
  recipeName: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
    marginTop: theme.spacing.sm,
    minHeight: 40,
  },
  recipeCategory: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.xs,
    marginTop: theme.spacing.xs,
  },
  featuredCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    elevation: 3,
    overflow: 'hidden',
    shadowColor: theme.colors.darkGreen,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  featuredFavouriteButton: {
    position: 'absolute',
    right: theme.spacing.sm,
    top: theme.spacing.sm,
  },
  featuredImage: {
    height: 200,
    width: '100%',
  },
  featuredDetails: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
  },
  featuredText: {
    flex: 1,
    paddingRight: theme.spacing.sm,
  },
  featuredEyebrow: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.bold,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  featuredTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    marginTop: theme.spacing.xs,
  },
  featuredArrow: {
    alignItems: 'center',
    backgroundColor: theme.colors.softSurface,
    borderRadius: theme.borderRadius.full,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  ingredientItem: {
    alignItems: 'center',
    borderBottomColor: theme.colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingVertical: theme.spacing.md,
  },
  ingredientDot: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.borderRadius.full,
    height: 8,
    marginRight: theme.spacing.md,
    width: 8,
  },
  ingredientName: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.fontSize.md,
  },
  ingredientMeasurement: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginLeft: theme.spacing.md,
  },
  stateContainer: {
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    marginVertical: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  stateTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
    marginTop: theme.spacing.sm,
  },
  stateMessage: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    lineHeight: theme.typography.lineHeight.body,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
    marginTop: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
  },
  retryLabel: {
    color: theme.colors.white,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: theme.colors.softBackground,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
  },
});
