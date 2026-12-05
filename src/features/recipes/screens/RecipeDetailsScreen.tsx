import React from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import type { MainStackScreenProps } from '../../../navigation/types';
import { theme } from '../../../theme/theme';
import { extractMealIngredients, toRecipe } from '../../../types/recipe';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import {
  EmptyState,
  ErrorView,
  IngredientItem,
  LoadingView,
  RecipeImage,
} from '../components/RecipeComponents';
import { useGetMealDetailsQuery } from '../services/recipeApi';
import { OfflineIndicator } from '../../network/components/OfflineIndicator';
import { useConnectivity } from '../../network/useConnectivity';

type Props = MainStackScreenProps<'RecipeDetails'>;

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

function splitInstructions(instructions: string | null | undefined): string[] {
  return instructions
    ? instructions
        .split(/\r?\n+/)
        .map(instruction => instruction.trim())
        .filter(Boolean)
    : [];
}

async function openExternalLink(url: string, label: string): Promise<void> {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert(`Unable to open ${label}`, 'Please try again later.');
  }
}

export const RecipeDetailsScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const {
    data,
    error,
    isLoading,
    refetch,
  } = useGetMealDetailsQuery(route.params.recipeId);
  const { status } = useConnectivity();
  const meal = data?.meals?.[0];
  const favourite = meal ? toRecipe(meal) : undefined;
  const ingredients = meal ? extractMealIngredients(meal) : [];
  const instructions = splitInstructions(meal?.strInstructions);
  const tags = meal?.strTags
    ?.split(',')
    .map(tag => tag.trim())
    .filter(Boolean);
  const sourceUrl = meal?.strSource;
  const youtubeUrl = meal?.strYoutube;

  return (
    <SafeAreaView style={styles.safeArea}>
      <OfflineIndicator />
      <View style={styles.topBar}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Feather name="arrow-left" size={22} color={theme.colors.text} />
        </Pressable>
        <Text style={styles.topBarTitle}>Recipe details</Text>
        <View style={styles.topBarSpacer} />
      </View>

      {isLoading ? (
        <View style={styles.centeredState}>
          <LoadingView message="Loading recipe..." />
        </View>
      ) : error && status === 'offline' ? (
        <View style={styles.centeredState}>
          <EmptyState message="This recipe is not available offline yet. Open it while online to save it for later." />
        </View>
      ) : error ? (
        <View style={styles.centeredState}>
          <ErrorView message={getErrorMessage(error)} onRetry={refetch} />
        </View>
      ) : !meal ? (
        <View style={styles.centeredState}>
          <EmptyState message="This recipe is no longer available." />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <RecipeImage uri={meal.strMealThumb} style={styles.heroImage} />
          <View style={styles.recipeHeader}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{meal.strMeal}</Text>
              {favourite ? <FavouriteButton recipe={favourite} /> : null}
            </View>
            <View style={styles.metadata}>
              {meal.strCategory ? (
                <View style={styles.metadataItem}>
                  <Feather
                    name="book-open"
                    size={15}
                    color={theme.colors.primary}
                  />
                  <Text style={styles.metadataText}>{meal.strCategory}</Text>
                </View>
              ) : null}
              {meal.strArea ? (
                <View style={styles.metadataItem}>
                  <Feather
                    name="map-pin"
                    size={15}
                    color={theme.colors.primary}
                  />
                  <Text style={styles.metadataText}>{meal.strArea}</Text>
                </View>
              ) : null}
            </View>
            {tags?.length ? (
              <View style={styles.tags}>
                {tags.map((tag, index) => (
                  <View key={`${tag}-${index}`} style={styles.tag}>
                    <Text style={styles.tagLabel}>{tag}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            {ingredients.length ? (
              ingredients.map((ingredient, index) => (
                <IngredientItem
                  key={`${ingredient.name}-${index}`}
                  name={ingredient.name}
                  measurement={ingredient.measurement}
                />
              ))
            ) : (
              <Text style={styles.mutedText}>
                Ingredient information is not available for this recipe.
              </Text>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cooking instructions</Text>
            {instructions.length ? (
              instructions.map((instruction, index) => (
                <View
                  key={`${index}-${instruction.slice(0, 20)}`}
                  style={styles.instructionRow}
                >
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.instructionText}>{instruction}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.mutedText}>
                Cooking instructions are not available for this recipe.
              </Text>
            )}
          </View>

          {sourceUrl || youtubeUrl ? (
            <View style={[styles.section, styles.linksSection]}>
              <Text style={styles.sectionTitle}>More about this recipe</Text>
              {sourceUrl ? (
                <Pressable
                  accessibilityRole="link"
                  onPress={() => openExternalLink(sourceUrl, 'recipe source')}
                  style={styles.externalLink}
                >
                  <Feather
                    name="external-link"
                    size={18}
                    color={theme.colors.primary}
                  />
                  <Text style={styles.externalLinkText}>View recipe source</Text>
                </Pressable>
              ) : null}
              {youtubeUrl ? (
                <Pressable
                  accessibilityRole="link"
                  onPress={() => openExternalLink(youtubeUrl, 'YouTube')}
                  style={styles.externalLink}
                >
                  <Feather
                    name="youtube"
                    size={18}
                    color={theme.colors.primary}
                  />
                  <Text style={styles.externalLinkText}>Watch on YouTube</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.full,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  topBarTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  topBarSpacer: {
    width: 42,
  },
  content: {
    paddingBottom: theme.spacing.xxl,
    paddingHorizontal: theme.spacing.md,
  },
  heroImage: {
    borderRadius: theme.borderRadius.lg,
    height: 270,
    width: '100%',
  },
  recipeHeader: {
    paddingTop: theme.spacing.lg,
  },
  title: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    lineHeight: theme.typography.lineHeight.heading,
    marginRight: theme.spacing.sm,
  },
  titleRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metadata: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: theme.spacing.sm,
  },
  metadataItem: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: theme.spacing.xs,
    marginRight: theme.spacing.lg,
  },
  metadataText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    marginLeft: theme.spacing.xs,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: theme.spacing.sm,
  },
  tag: {
    backgroundColor: theme.colors.softSurface,
    borderRadius: theme.borderRadius.full,
    marginBottom: theme.spacing.xs,
    marginRight: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  tagLabel: {
    color: theme.colors.darkGreen,
    fontSize: theme.typography.fontSize.xs,
  },
  section: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.lg,
    padding: theme.spacing.md,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    marginBottom: theme.spacing.sm,
  },
  mutedText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.fontSize.sm,
    lineHeight: theme.typography.lineHeight.body,
    paddingVertical: theme.spacing.sm,
  },
  instructionRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginTop: theme.spacing.md,
  },
  stepNumber: {
    alignItems: 'center',
    backgroundColor: theme.colors.softSurface,
    borderRadius: theme.borderRadius.full,
    height: 28,
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
    width: 28,
  },
  stepNumberText: {
    color: theme.colors.darkGreen,
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.bold,
  },
  instructionText: {
    color: theme.colors.textSecondary,
    flex: 1,
    fontSize: theme.typography.fontSize.md,
    lineHeight: theme.typography.lineHeight.body,
  },
  linksSection: {
    marginBottom: theme.spacing.md,
  },
  externalLink: {
    alignItems: 'center',
    borderTopColor: theme.colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingVertical: theme.spacing.md,
  },
  externalLinkText: {
    color: theme.colors.primary,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.medium,
    marginLeft: theme.spacing.sm,
  },
  centeredState: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.spacing.md,
  },
});
