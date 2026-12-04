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

/**
 * Development builds can answer every request from the in-memory mock API
 * (lib/api/mock) until the Express API exists. Release builds never use it:
 * the `__DEV__` check lets the minifier drop the mock from the bundle.
 */
export const USE_MOCK_API = __DEV__ && process.env.EXPO_PUBLIC_API_MOCK === "1";

if (__DEV__ && !API_URL && !USE_MOCK_API) {
  console.warn("Neither EXPO_PUBLIC_API_URL nor EXPO_PUBLIC_API_MOCK=1 is set, so API requests will fail. See README.md › Configure.");
}

const REQUEST_TIMEOUT_MS = 15_000;

type RawBaseQuery = BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>;

function createRawBaseQuery(): RawBaseQuery {
  if (USE_MOCK_API) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded lazily so release builds drop it
    return (require("./mock/base-query") as typeof import("./mock/base-query")).mockBaseQuery;
  }
  return fetchBaseQuery({
    baseUrl: API_URL,
    timeout: REQUEST_TIMEOUT_MS,
    prepareHeaders: (headers) => {
      const token = getAccessToken();
      if (token) headers.set("Authorization", `Bearer ${token}`);
      headers.set("Accept", "application/json");
      return headers;
    },
  });
}

const rawBaseQuery = createRawBaseQuery();

const refreshMutex = new Mutex();

type RefreshOutcome =
  | { refreshed: true }
  /** `sessionOver`: the server rejected the refresh token. Otherwise the refresh could not be done right now. */
  | { refreshed: false; sessionOver: boolean; error?: FetchBaseQueryError };

/**
 * Exchanges the refresh token for a new pair. Only the server rejecting the
 * refresh token (401/403) ends the session: offline, a timeout or a server
 * error keeps the tokens, so the user stays signed in and the next request tries again.
 */
async function refreshSession(api: Parameters<BaseQueryFn>[1], extraOptions: object): Promise<RefreshOutcome> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return { refreshed: false, sessionOver: true };

  const result = await rawBaseQuery(
    { url: "/auth/refresh", method: "POST", body: { refreshToken } },
    api,
    extraOptions,
  );
  if (result.error) {
    const { status } = result.error;
    return { refreshed: false, sessionOver: status === 401 || status === 403, error: result.error };
  }
  const parsed = TokenPairSchema.safeParse(result.data);
  if (!parsed.success) {
    return { refreshed: false, sessionOver: false, error: { status: "CUSTOM_ERROR", error: "Unexpected response from the server (TokenPair)" } };
  }

  await saveTokens(parsed.data);
  return { refreshed: true };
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
    const outcome = await refreshSession(api, extraOptions);
    if (outcome.refreshed) {
      result = await rawBaseQuery(args, api, extraOptions);
    } else if (outcome.sessionOver) {
      await clearTokens();
      api.dispatch(sessionExpired());
    } else if (outcome.error) {
      // Report why the refresh failed (e.g. offline) instead of the 401, so screens show the network state.
      result = { error: outcome.error };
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
