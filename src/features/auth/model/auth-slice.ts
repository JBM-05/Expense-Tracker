import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { User } from "@/contracts/auth";
import { sessionExpired } from "@/lib/auth/session-events";

/**
 * Auth state holds only what the UI needs. Tokens are never stored here
 * (see lib/auth/session.ts).
 */
export type AuthStatus = "restoring" | "signedOut" | "signedIn";

export type AuthState = {
  status: AuthStatus;
  /** Null while signed in offline, before the profile could be fetched. */
  user: User | null;
};

const initialState: AuthState = { status: "restoring", user: null };

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    signedIn(state, action: PayloadAction<User | null>) {
      state.status = "signedIn";
      state.user = action.payload;
    },
    signedOut(state) {
      state.status = "signedOut";
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(sessionExpired, (state) => {
      state.status = "signedOut";
      state.user = null;
    });
  },
  selectors: {
    selectAuthStatus: (state) => state.status,
    selectCurrentUser: (state) => state.user,
  },
});

export const { signedIn, signedOut } = authSlice.actions;
export const { selectAuthStatus, selectCurrentUser } = authSlice.selectors;
