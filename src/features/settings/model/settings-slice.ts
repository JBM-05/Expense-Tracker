import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/**
 * Preferences that belong to this device, not the account. Face ID / fingerprint
 * unlock is per device by nature. Kept in memory until Sprint 4 adds
 * expo-local-authentication and stores the choice on the device.
 */
export type SettingsState = {
  biometricUnlock: boolean;
};

const initialState: SettingsState = { biometricUnlock: false };

export const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    biometricUnlockChanged(state, action: PayloadAction<boolean>) {
      state.biometricUnlock = action.payload;
    },
  },
  selectors: {
    selectBiometricUnlock: (state) => state.biometricUnlock,
  },
});

export const { biometricUnlockChanged } = settingsSlice.actions;
export const { selectBiometricUnlock } = settingsSlice.selectors;
