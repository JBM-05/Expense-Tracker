/** Request/response shapes shared by the mock router and its handlers. */
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

import type { ApiError } from "@/contracts/error";

export type MockRequest = {
  method: string;
  path: string;
  /** Path parameters from the route pattern, e.g. { id } for /expenses/:id. */
  params: Record<string, string>;
  query: Record<string, string>;
  body: unknown;
  /** The bearer token sent with the request, if any. */
  accessToken: string | null;
};

export type MockResult = { data: unknown } | { error: FetchBaseQueryError };

export function ok(data: unknown): MockResult {
  return { data };
}

export function noContent(): MockResult {
  return { data: null };
}

export function fail(status: number, code: string, message: string, details?: Record<string, unknown>): MockResult {
  const data: ApiError = { error: { code, message, ...(details ? { details } : {}) } };
  return { error: { status, data } };
}

export const notFound = (what: string) => fail(404, "NOT_FOUND", `${what} not found.`);

/** Validation failure in the API's error format, built from a zod error. */
export function invalid(issues: { path: PropertyKey[]; message: string }[]): MockResult {
  return fail(400, "VALIDATION_FAILED", issues[0]?.message ?? "The request is not valid.", {
    fields: Object.fromEntries(issues.map((issue) => [issue.path.map(String).join("."), issue.message])),
  });
}
