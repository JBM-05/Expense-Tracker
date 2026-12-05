import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";

import { ApiErrorSchema } from "@/contracts/error";

export type RequestError = FetchBaseQueryError | SerializedError | undefined;

/** True when the request never got an answer (offline, DNS failure, timeout). */
export function isNetworkError(error: RequestError): boolean {
  return !!error && "status" in error && (error.status === "FETCH_ERROR" || error.status === "TIMEOUT_ERROR");
}

/** The API error code ("INVALID_CREDENTIALS", "EMAIL_TAKEN", ...) when the server sent one. */
export function apiErrorCode(error: RequestError): string | undefined {
  if (!error || !("status" in error) || typeof error.status !== "number") return undefined;
  const parsed = ApiErrorSchema.safeParse(error.data);
  return parsed.success ? parsed.data.error.code : undefined;
}

/** A short, user-facing explanation. Never includes tokens, URLs or raw server output. */
export function describeRequestError(error: RequestError): string {
  if (isNetworkError(error)) return "Couldn’t reach PocketWise. Check your connection and try again.";
  if (error && "status" in error && typeof error.status === "number") {
    const parsed = ApiErrorSchema.safeParse(error.data);
    if (parsed.success) return parsed.data.error.message;
    if (error.status === 401) return "Your email or password is incorrect.";
    if (error.status === 429) return "Too many attempts. Wait a minute and try again.";
  }
  return "Something went wrong. Try again.";
}
