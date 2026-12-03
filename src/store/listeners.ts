/**
 * Side effects that react to actions. The offline outbox replay will be
 * registered here too (on startup, `appForegrounded` and `connectivityChanged(true)`).
 */
import { createListenerMiddleware, isAnyOf } from "@reduxjs/toolkit";

import { signedOut } from "@/features/auth/model/auth-slice";
import { api } from "@/lib/api/base-api";
import { clearTokens } from "@/lib/auth/session";
import { sessionExpired } from "@/lib/auth/session-events";

import type { AppDispatch, RootState } from "./store";

export const listenerMiddleware = createListenerMiddleware();

export const startAppListening = listenerMiddleware.startListening.withTypes<RootState, AppDispatch>();

// On sign-out, forget the tokens and every cached response of the previous user.
startAppListening({
  matcher: isAnyOf(signedOut, sessionExpired),
  effect: async (_action, { dispatch }) => {
    await clearTokens();
    dispatch(api.util.resetApiState());
  },
});
