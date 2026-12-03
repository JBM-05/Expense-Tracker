/**
 * A base query that answers the PocketWise REST contract from memory, so the
 * whole UI runs before the Express API exists. It sits under the re-auth
 * wrapper in base-api.ts in place of fetchBaseQuery, so token refresh,
 * response validation and error handling run exactly as with the real API.
 *
 * Development only: base-api.ts loads it when EXPO_PUBLIC_API_MOCK=1.
 */
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";

import { getAccessToken } from "@/lib/auth/session";
import { getScenario } from "@/lib/dev/scenario";

import * as auth from "./handlers/auth";
import * as money from "./handlers/budgets-reports";
import * as expenses from "./handlers/expenses";
import { fail, type MockRequest, type MockResult } from "./http";

type Handler = (request: MockRequest) => MockResult;
type Route = { method: string; pattern: RegExp; keys: string[]; handler: Handler; public?: boolean };

function route(method: string, path: string, handler: Handler, isPublic = false): Route {
  const keys: string[] = [];
  const source = path.replace(/:(\w+)/g, (_, key: string) => {
    keys.push(key);
    return "([^/]+)";
  });
  return { method, pattern: new RegExp(`^${source}$`), keys, handler, public: isPublic };
}

const ROUTES: Route[] = [
  route("POST", "/auth/login", auth.login, true),
  route("POST", "/auth/register", auth.register, true),
  route("POST", "/auth/refresh", auth.refresh, true),
  route("POST", "/auth/forgot-password", auth.forgotPassword, true),
  route("GET", "/me", auth.getMe),
  route("PATCH", "/me", auth.updateMe),
  route("DELETE", "/me", auth.deleteMe),
  route("GET", "/budgets/:month", money.getBudget),
  route("PUT", "/budgets/:month", money.putBudget),
  route("GET", "/reports/summary", money.getSummary),
  route("GET", "/reports/category/:name", money.getCategoryReport),
  route("GET", "/expenses", expenses.listExpenses),
  route("POST", "/expenses", expenses.createExpense),
  route("GET", "/expenses/:id", expenses.getExpense),
  route("PATCH", "/expenses/:id", expenses.updateExpense),
  route("DELETE", "/expenses/:id", expenses.deleteExpense),
  route("POST", "/expenses/:id/receipt", expenses.attachReceipt),
  route("DELETE", "/expenses/:id/receipt", expenses.removeReceipt),
];

let latencyMs = 300;

/** Simulated network delay. Tests set it to 0. */
export function setMockLatency(ms: number): void {
  latencyMs = ms;
}

function toQuery(params: unknown): Record<string, string> {
  if (!params || typeof params !== "object") return {};
  const query: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    query[key] = Array.isArray(value) ? value.join(",") : String(value);
  }
  return query;
}

/** Routes one request. Exported for tests; the app uses mockBaseQuery. */
export function handleMockRequest(args: string | FetchArgs, accessToken: string | null): MockResult {
  const { url, method = "GET", body, params } = typeof args === "string" ? { url: args } : args;
  const [path, search = ""] = url.split("?");
  const query = { ...Object.fromEntries(new URLSearchParams(search)), ...toQuery(params) };
  const upperMethod = method.toUpperCase();

  for (const candidate of ROUTES) {
    if (candidate.method !== upperMethod) continue;
    const match = candidate.pattern.exec(path);
    if (!match) continue;
    const request: MockRequest = {
      method: upperMethod,
      path,
      params: Object.fromEntries(candidate.keys.map((key, index) => [key, decodeURIComponent(match[index + 1])])),
      query,
      // fetchBaseQuery sends JSON; a round trip drops undefined fields as the network would.
      body: body === undefined ? null : JSON.parse(JSON.stringify(body)),
      accessToken,
    };
    if (!candidate.public && !auth.isAuthorized(request)) return fail(401, "UNAUTHORIZED", "Log in again.");
    return candidate.handler(request);
  }
  return fail(404, "NOT_FOUND", `No mock route for ${upperMethod} ${path}.`);
}

export const mockBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args) => {
  if (latencyMs > 0) await new Promise((resolve) => setTimeout(resolve, latencyMs));
  if (getScenario().network !== "online") {
    return { error: { status: "FETCH_ERROR", error: "TypeError: Network request failed" } };
  }
  // Copy through JSON so cached data never shares objects with the mock database.
  const result = handleMockRequest(args, getAccessToken());
  return "data" in result ? { data: result.data === null ? null : JSON.parse(JSON.stringify(result.data)) } : result;
};
