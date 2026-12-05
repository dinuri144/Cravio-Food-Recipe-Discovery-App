import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import { toggleFavourite } from '../favouritesSlice';
import type { Recipe } from '../../../types/recipe';
import { theme } from '../../../theme/theme';

interface FavouriteButtonProps {
  recipe: Recipe;
}

export const FavouriteButton: React.FC<FavouriteButtonProps> = ({
  recipe,
}) => {
  const dispatch = useAppDispatch();
  const isFavourite = useAppSelector(state =>
    state.favourites.items.some(item => item.id === recipe.id),
  );
  const isHydrated = useAppSelector(state => state.favourites.isHydrated);
  const hasStorageError = useAppSelector(
    state => state.favourites.hasStorageError,
  );

  return (
    <Pressable
      accessibilityLabel={
        isFavourite
          ? `Remove ${recipe.title} from favourites`
          : `Add ${recipe.title} to favourites`
      }
      accessibilityRole="button"
      accessibilityState={{
        selected: isFavourite,
        disabled: !isHydrated || hasStorageError,
      }}
      disabled={!isHydrated || hasStorageError}
      hitSlop={8}
      onPress={() => dispatch(toggleFavourite(recipe))}
      style={styles.button}
    >
      <FontAwesome
        name={isFavourite ? 'heart' : 'heart-o'}
        size={18}
        color={isFavourite ? theme.colors.primary : theme.colors.darkGreen}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.full,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
});
