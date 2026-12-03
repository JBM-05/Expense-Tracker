import { clearStaleSessionAfterReinstall, getRefreshToken } from "@/lib/auth/session";
import type { AppDispatch, RootState } from "@/store/store";

import { authApi } from "../api";
import { selectAuthStatus, signedIn, signedOut } from "./auth-slice";

/**
 * Runs once at startup while the splash screen is visible.
 * - No refresh token: signed out.
 * - Profile loads: signed in.
 * - Offline or server trouble: stay signed in without a profile, so expenses
 *   can still be logged offline. Only a rejected refresh token signs the user out
 *   (the API layer dispatches sessionExpired for that).
 */
export function restoreSession() {
  return async (dispatch: AppDispatch, getState: () => RootState) => {
    try {
      await clearStaleSessionAfterReinstall();
      if (!(await getRefreshToken())) {
        dispatch(signedOut());
        return;
      }

      const result = await dispatch(authApi.endpoints.getMe.initiate(undefined, { subscribe: false }));
      if (selectAuthStatus(getState()) !== "restoring") return; // session expired meanwhile

      dispatch(signedIn(result.data ?? null));
    } catch {
      dispatch(signedOut());
    }
  };
}
