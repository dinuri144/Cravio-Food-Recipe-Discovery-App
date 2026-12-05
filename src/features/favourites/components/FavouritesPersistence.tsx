import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import {
  hydrateFavourites,
  resetFavourites,
} from '../favouritesSlice';
import { saveFavourites } from '../services/favouritesStorage';

export const FavouritesPersistence: React.FC = () => {
  const dispatch = useAppDispatch();
  const userId = useAppSelector(state =>
    state.auth.user ? String(state.auth.user.id) : null,
  );
  const isInitializing = useAppSelector(state => state.auth.isInitializing);
  const items = useAppSelector(state => state.favourites.items);
  const ownerId = useAppSelector(state => state.favourites.ownerId);
  const isHydrated = useAppSelector(state => state.favourites.isHydrated);
  const hasStorageError = useAppSelector(
    state => state.favourites.hasStorageError,
  );

  useEffect(() => {
    if (isInitializing) {
      return;
    }

    if (userId) {
      dispatch(hydrateFavourites(userId));
    } else {
      dispatch(resetFavourites());
    }
  }, [dispatch, isInitializing, userId]);

  useEffect(() => {
    if (isHydrated && ownerId && !hasStorageError) {
      saveFavourites(ownerId, items).catch(error => {
        console.warn('Unable to persist favourites.', error);
      });
    }
  }, [hasStorageError, isHydrated, items, ownerId]);

  return null;
};
