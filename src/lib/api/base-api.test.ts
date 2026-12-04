import type { FetchArgs } from "@reduxjs/toolkit/query/react";

import { sessionExpired } from "../auth/session-events";

import { baseQueryWithReauth } from "./base-api";

const mockSession = {
  accessToken: "expired" as string | null,
  refreshToken: "refresh-1" as string | null,
};

jest.mock("../auth/session", () => ({
  getAccessToken: () => mockSession.accessToken,
  getRefreshToken: () => Promise.resolve(mockSession.refreshToken),
  saveTokens: (tokens: { accessToken: string; refreshToken: string }) => {
    mockSession.accessToken = tokens.accessToken;
    mockSession.refreshToken = tokens.refreshToken;
    return Promise.resolve();
  },
  clearTokens: () => {
    mockSession.accessToken = null;
    mockSession.refreshToken = null;
    return Promise.resolve();
  },
}));

type Reply = { status: number; body?: unknown } | "network-error";

function json(status: number, body: unknown = {}) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

/** Answers /me with 401 until a fresh access token is used, and /auth/refresh with `refreshReply`. */
function serve(refreshReply: Reply) {
  globalThis.fetch = jest.fn(async (input: RequestInfo | URL) => {
    const request = input as Request;
    const url = request.url;
    if (url.endsWith("/auth/refresh")) {
      if (refreshReply === "network-error") throw new TypeError("Network request failed");
      return json(refreshReply.status, refreshReply.body);
    }
    const authorized = request.headers.get("Authorization") === "Bearer fresh";
    return authorized ? json(200, { ok: true }) : json(401, { error: { code: "UNAUTHORIZED", message: "Log in again." } });
  }) as typeof fetch;
}

async function getMe() {
  const dispatch = jest.fn();
  const api = { dispatch, getState: () => ({}), signal: new AbortController().signal, abort: jest.fn(), extra: undefined, endpoint: "getMe", type: "query" as const };
  const result = await baseQueryWithReauth({ url: "/me" } satisfies FetchArgs, api as never, {});
  return { result, dispatch };
}

describe("baseQueryWithReauth", () => {
  beforeEach(() => {
    mockSession.accessToken = "expired";
    mockSession.refreshToken = "refresh-1";
  });

  it("refreshes once and retries the request", async () => {
    serve({ status: 200, body: { accessToken: "fresh", refreshToken: "refresh-2" } });
    const { result, dispatch } = await getMe();
    expect(result.data).toEqual({ ok: true });
    expect(mockSession.refreshToken).toBe("refresh-2");
    expect(dispatch).not.toHaveBeenCalled();
  });

  it("ends the session when the server rejects the refresh token", async () => {
    serve({ status: 401, body: { error: { code: "INVALID_REFRESH_TOKEN", message: "Your session has ended. Log in again." } } });
    const { dispatch } = await getMe();
    expect(dispatch).toHaveBeenCalledWith(sessionExpired());
    expect(mockSession.refreshToken).toBeNull();
  });

  it("keeps the session when the refresh fails offline, and reports the network error", async () => {
    serve("network-error");
    const { result, dispatch } = await getMe();
    expect(dispatch).not.toHaveBeenCalled();
    expect(mockSession.refreshToken).toBe("refresh-1");
    expect(result.error?.status).toBe("FETCH_ERROR");
  });

  it("keeps the session when the server fails to refresh", async () => {
    serve({ status: 503 });
    const { result, dispatch } = await getMe();
    expect(dispatch).not.toHaveBeenCalled();
    expect(mockSession.refreshToken).toBe("refresh-1");
    expect(result.error?.status).toBe(503);
  });
});
