import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ConnectivityStatus = 'unknown' | 'online' | 'offline';

export interface ConnectivityState {
  status: ConnectivityStatus;
  isConnected: boolean | null;
  isInternetReachable: boolean | null;
}

const initialState: ConnectivityState = {
  status: 'unknown',
  isConnected: null,
  isInternetReachable: null,
};

export function getConnectivityStatus(
  isConnected: boolean | null,
  isInternetReachable: boolean | null,
): ConnectivityStatus {
  if (isConnected === false || isInternetReachable === false) {
    return 'offline';
  }
  if (isConnected === true && isInternetReachable === true) {
    return 'online';
  }
  return 'unknown';
}

const connectivitySlice = createSlice({
  name: 'connectivity',
  initialState,
  reducers: {
    updateConnectivity(
      state,
      action: PayloadAction<{
        isConnected: boolean | null;
        isInternetReachable: boolean | null;
      }>,
    ) {
      state.isConnected = action.payload.isConnected;
      state.isInternetReachable = action.payload.isInternetReachable;
      state.status = getConnectivityStatus(
        action.payload.isConnected,
        action.payload.isInternetReachable,
      );
    },
  },
});

export const { updateConnectivity } = connectivitySlice.actions;
export default connectivitySlice.reducer;
