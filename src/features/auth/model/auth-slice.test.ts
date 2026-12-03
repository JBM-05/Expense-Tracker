import { sessionExpired } from "@/lib/auth/session-events";

import { authSlice, signedIn, signedOut, type AuthState } from "./auth-slice";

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
  it("starts in the restoring state", () => {
    expect(reduce(undefined, { type: "init" })).toEqual({ status: "restoring", user: null });
  });

  it("signs in and out", () => {
    const signedInState = reduce(undefined, signedIn(user));
    expect(signedInState).toEqual({ status: "signedIn", user });
    expect(reduce(signedInState, signedOut())).toEqual({ status: "signedOut", user: null });
  });

  it("signs out when the API reports the session expired", () => {
    const state: AuthState = { status: "signedIn", user };
    expect(reduce(state, sessionExpired())).toEqual({ status: "signedOut", user: null });
  });
});
