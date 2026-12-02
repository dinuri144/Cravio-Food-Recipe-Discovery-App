import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Recipe } from '../../types/recipe';

interface FavouritesState {
  items: Recipe[];
}

const initialState: FavouritesState = {
  items: [],
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite(state, action: PayloadAction<Recipe>) {
      if (!state.items.some(recipe => recipe.id === action.payload.id)) {
        state.items.push(action.payload);
      }
    },
    removeFavourite(state, action: PayloadAction<string>) {
      state.items = state.items.filter(recipe => recipe.id !== action.payload);
    },
    setFavourites(state, action: PayloadAction<Recipe[]>) {
      state.items = action.payload;
    },
    clearFavourites(state) {
      state.items = [];
    },
  },
});

export const {
  addFavourite,
  removeFavourite,
  setFavourites,
  clearFavourites,
} = favouritesSlice.actions;
export default favouritesSlice.reducer;
