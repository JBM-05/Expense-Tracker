/**
 * The single RTK Query API slice. Features add their endpoints with
 * `api.injectEndpoints(...)` in their own `api.ts`.
 *
 * - Requests time out, so a dead network never leaves a spinner forever.
 * - A 401 triggers one token refresh shared by all waiting requests (mutex),
 *   then the original request is retried once.
 * - Responses are validated with the zod contracts via `responseSchema`; a
 *   mismatch becomes a normal error instead of crashing the app.
 */
import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { Mutex } from "async-mutex";

import { TokenPairSchema } from "@/contracts/auth";

import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from "../auth/session";
import { sessionExpired } from "../auth/session-events";

/** Public by design: EXPO_PUBLIC_* values are compiled into the app. Never put secrets here. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "";

if (__DEV__ && !API_URL) {
  console.warn("EXPO_PUBLIC_API_URL is not set, so API requests will fail. See README.md › Configure.");
}

const REQUEST_TIMEOUT_MS = 15_000;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  timeout: REQUEST_TIMEOUT_MS,
  prepareHeaders: (headers) => {
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    headers.set("Accept", "application/json");
    return headers;
  },
});

const refreshMutex = new Mutex();

/** Exchanges the refresh token for a new pair. Returns false when the session is over. */
async function refreshSession(api: Parameters<BaseQueryFn>[1], extraOptions: object): Promise<boolean> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return false;

  const result = await rawBaseQuery(
    { url: "/auth/refresh", method: "POST", body: { refreshToken } },
    api,
    extraOptions,
  );
  const parsed = TokenPairSchema.safeParse(result.data);
  if (!parsed.success) return false;

  await saveTokens(parsed.data);
  return true;
}

export const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  await refreshMutex.waitForUnlock();
  let result = await rawBaseQuery(args, api, extraOptions);
  const url = typeof args === "string" ? args : args.url;
  // A 401 from /auth/* (e.g. a wrong password) is an answer, not an expired session.
  if (result.error?.status !== 401 || url.startsWith("/auth/")) return result;

  if (refreshMutex.isLocked()) {
    // Another request is already refreshing; wait for it, then retry.
    await refreshMutex.waitForUnlock();
    return rawBaseQuery(args, api, extraOptions);
  }

  const release = await refreshMutex.acquire();
  try {
    if (await refreshSession(api, extraOptions)) {
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      await clearTokens();
      api.dispatch(sessionExpired());
    }
  } finally {
    release();
  }
  return result;
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Me", "Expense", "Budget", "Report"],
  catchSchemaFailure: (error) => ({
    status: "CUSTOM_ERROR" as const,
    error: `Unexpected response from the server (${error.schemaName})`,
  }),
  endpoints: () => ({}),
});
