import NetInfo from '@react-native-community/netinfo';
import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from '../../services/baseApi';
import authReducer from '../../features/auth/authSlice';
import favouritesReducer from '../../features/favourites/favouritesSlice';
import connectivityReducer, {
  getConnectivityStatus,
  updateConnectivity,
  type ConnectivityStatus,
} from '../../features/network/connectivitySlice';
import themeReducer from '../../features/theme/themeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    connectivity: connectivityReducer,
    theme: themeReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

setupListeners(store.dispatch, (dispatch, actions) =>
  NetInfo.addEventListener(state => {
    const status: ConnectivityStatus = getConnectivityStatus(
      state.isConnected,
      state.isInternetReachable,
    );
    dispatch(
      updateConnectivity({
        isConnected: state.isConnected,
        isInternetReachable: state.isInternetReachable,
      }),
    );
    if (status === 'online') {
      dispatch(actions.onOnline());
    } else if (status === 'offline') {
      dispatch(actions.onOffline());
    }
  }),
);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
