import { configureStore } from "@reduxjs/toolkit";

import { authSlice } from "@/features/auth/model/auth-slice";
import { settingsSlice } from "@/features/settings/model/settings-slice";
import { api } from "@/lib/api/base-api";

import { listenerMiddleware } from "./listeners";
import { uiSlice } from "./ui-slice";

/** Creates a store; tests call this to get a fresh one. */
export function makeStore() {
  return configureStore({
    reducer: {
      [api.reducerPath]: api.reducer,
      [authSlice.reducerPath]: authSlice.reducer,
      [uiSlice.reducerPath]: uiSlice.reducer,
      [settingsSlice.reducerPath]: settingsSlice.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(listenerMiddleware.middleware).concat(api.middleware),
  });
}

export const store = makeStore();

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
