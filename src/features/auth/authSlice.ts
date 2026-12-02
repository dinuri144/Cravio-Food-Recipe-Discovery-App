import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { logoutUser, restoreUserSession } from './services/authService';
import type { AuthUser } from './types/authTypes';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  sessionError: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isInitializing: true,
  sessionError: null,
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Unable to verify your saved session. Please try again.';
}

export const restoreSession = createAsyncThunk<
  AuthUser | null,
  void,
  { rejectValue: string }
>('auth/restoreSession', async (_, { rejectWithValue }) => {
  try {
    return await restoreUserSession();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const logout = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await logoutUser();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.sessionError = null;
    },
    setAuthenticated(state, action: PayloadAction<boolean>) {
      state.isAuthenticated = action.payload && state.user !== null;
    },
    setInitializing(state, action: PayloadAction<boolean>) {
      state.isInitializing = action.payload;
    },
    clearAuth(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.sessionError = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(restoreSession.pending, state => {
        state.isInitializing = true;
        state.sessionError = null;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = action.payload !== null;
        state.isInitializing = false;
        state.sessionError = null;
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isInitializing = false;
        state.sessionError =
          action.payload ??
          'Unable to verify your saved session. Please try again.';
      })
      .addCase(logout.fulfilled, state => {
        state.user = null;
        state.isAuthenticated = false;
        state.sessionError = null;
      });
  },
});

export const {
  setUser,
  setAuthenticated,
  setInitializing,
  clearAuth,
} = authSlice.actions;
export default authSlice.reducer;
