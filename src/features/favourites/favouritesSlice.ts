import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Recipe } from '../../types/recipe';
import { loadFavourites } from './services/favouritesStorage';

interface FavouritesState {
  items: Recipe[];
  ownerId: string | null;
  isHydrated: boolean;
  hasStorageError: boolean;
}

const initialState: FavouritesState = {
  items: [],
  ownerId: null,
  isHydrated: false,
  hasStorageError: false,
};

export const hydrateFavourites = createAsyncThunk(
  'favourites/hydrate',
  async (userId: string): Promise<Recipe[]> => loadFavourites(userId),
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite(state, action: PayloadAction<Recipe>) {
      if (!state.items.some(recipe => recipe.id === action.payload.id)) {
        state.items.push(action.payload);
      }
    },
    toggleFavourite(state, action: PayloadAction<Recipe>) {
      const existingIndex = state.items.findIndex(
        recipe => recipe.id === action.payload.id,
      );
      if (existingIndex >= 0) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.push(action.payload);
      }
    },
    removeFavourite(state, action: PayloadAction<string>) {
      state.items = state.items.filter(recipe => recipe.id !== action.payload);
    },
    setFavourites(state, action: PayloadAction<Recipe[]>) {
      state.items = action.payload.filter(
        (recipe, index, recipes) =>
          recipes.findIndex(candidate => candidate.id === recipe.id) === index,
      );
    },
    resetFavourites() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateFavourites.pending, (state, action) => {
        state.items = [];
        state.ownerId = action.meta.arg;
        state.isHydrated = false;
        state.hasStorageError = false;
      })
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        if (state.ownerId === action.meta.arg) {
          state.items = action.payload;
          state.isHydrated = true;
          state.hasStorageError = false;
        }
      })
      .addCase(hydrateFavourites.rejected, (state, action) => {
        if (state.ownerId === action.meta.arg) {
          state.isHydrated = true;
          state.hasStorageError = true;
        }
      });
  },
});

export const {
  addFavourite,
  toggleFavourite,
  removeFavourite,
  setFavourites,
  resetFavourites,
} = favouritesSlice.actions;
export default favouritesSlice.reducer;
