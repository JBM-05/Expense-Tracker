import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { User } from "@/contracts/auth";
import { sessionExpired } from "@/lib/auth/session-events";

import { authApi } from "../api";

/**
 * Auth state holds only what the UI needs. Tokens are never stored here
 * (see lib/auth/session.ts).
 */
export type AuthStatus = "restoring" | "signedOut" | "signedIn";

export type AuthState = {
  status: AuthStatus;
  /** Null while signed in offline, before the profile could be fetched. */
  user: User | null;
  /**
   * True from account creation until the budget and notification steps (A7, A8)
   * are done or skipped. Kept in memory only: if the app restarts mid-way the
   * user lands on Home, where a missing budget has its own prompt.
   */
  onboardingPending: boolean;
};

const initialState: AuthState = { status: "restoring", user: null, onboardingPending: false };

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    signedIn(state, action: PayloadAction<User | null>) {
      state.status = "signedIn";
      state.user = action.payload;
      state.onboardingPending = false;
    },
    /** A new account: signed in, then onboarding. */
    registered(state, action: PayloadAction<User>) {
      state.status = "signedIn";
      state.user = action.payload;
      state.onboardingPending = true;
    },
    onboardingFinished(state) {
      state.onboardingPending = false;
    },
    signedOut(state) {
      state.status = "signedOut";
      state.user = null;
      state.onboardingPending = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sessionExpired, (state) => {
        state.status = "signedOut";
        state.user = null;
        state.onboardingPending = false;
      })
      // Keep the profile in step with the server after it is read or edited.
      .addMatcher(authApi.endpoints.getMe.matchFulfilled, (state, action) => {
        if (state.status === "signedIn") state.user = action.payload;
      })
      .addMatcher(authApi.endpoints.updateMe.matchFulfilled, (state, action) => {
        if (state.status === "signedIn") state.user = action.payload;
      });
  },
  selectors: {
    selectAuthStatus: (state) => state.status,
    selectCurrentUser: (state) => state.user,
    selectOnboardingPending: (state) => state.onboardingPending,
  },
});

export const { signedIn, registered, onboardingFinished, signedOut } = authSlice.actions;
export const { selectAuthStatus, selectCurrentUser, selectOnboardingPending } = authSlice.selectors;
