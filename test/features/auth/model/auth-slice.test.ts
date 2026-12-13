import { sessionExpired } from "@/lib/auth/session-events";

import { authSlice, onboardingFinished, registered, signedIn, signedOut, type AuthState } from "@/features/auth/model/auth-slice";

const user = {
  id: "u1",
  name: "Sara",
  email: "sara@example.edu",
  currency: "LYD",
  timeZone: "Africa/Tripoli",
  notifications: { budgetAlerts: true, dailyReminder: false, reminderTime: "20:00" },
};

const reduce = authSlice.reducer;

describe("authSlice", () => {
  // On launch the app is restoring the saved session, so it shows neither sign-in nor the home screen yet.
  it("starts in the restoring state", () => {
    expect(reduce(undefined, { type: "init" })).toEqual({ status: "restoring", user: null, onboardingPending: false });
  });

  // Signing in stores the user, and signing out clears them.
  it("signs in and out", () => {
    const signedInState = reduce(undefined, signedIn(user));
    expect(signedInState).toEqual({ status: "signedIn", user, onboardingPending: false });
    expect(reduce(signedInState, signedOut())).toEqual({ status: "signedOut", user: null, onboardingPending: false });
  });

  // A new account is signed in with onboarding still to do, and finishing onboarding clears that flag.
  it("starts onboarding after registration and ends it when finished", () => {
    const state = reduce(undefined, registered(user));
    expect(state).toEqual({ status: "signedIn", user, onboardingPending: true });
    expect(reduce(state, onboardingFinished()).onboardingPending).toBe(false);
  });

  // When the API reports the session has expired, the user is signed out and the onboarding flag is cleared.
  it("signs out when the API reports the session expired", () => {
    const state: AuthState = { status: "signedIn", user, onboardingPending: true };
    expect(reduce(state, sessionExpired())).toEqual({ status: "signedOut", user: null, onboardingPending: false });
  });
});
