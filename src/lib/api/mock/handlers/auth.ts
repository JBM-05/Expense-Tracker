import { ForgotPasswordInputSchema, LoginInputSchema, RegisterInputSchema, UpdateMeInputSchema, type AuthResponse } from "@/contracts/auth";

import { db, newId } from "../db";
import { fail, invalid, noContent, ok, type MockRequest, type MockResult } from "../http";
import { DEFAULT_NOTIFICATIONS } from "../seed";

const REFRESH_PREFIX = "mock-refresh-";

function issueTokens(): { accessToken: string; refreshToken: string } {
  const accessToken = newId("mock-access");
  db.accessTokens.add(accessToken);
  return { accessToken, refreshToken: `${REFRESH_PREFIX}${newId("r")}` };
}

/** True when the request carries an access token this process issued. */
export function isAuthorized(request: MockRequest): boolean {
  return request.accessToken !== null && db.accessTokens.has(request.accessToken) && db.account !== null;
}

export function login(request: MockRequest): MockResult {
  const parsed = LoginInputSchema.safeParse(request.body);
  if (!parsed.success) return invalid(parsed.error.issues);
  const account = db.account;
  if (!account || account.user.email !== parsed.data.email || account.password !== parsed.data.password) {
    return fail(401, "INVALID_CREDENTIALS", "Incorrect email or password. Try again or reset your password.");
  }
  const response: AuthResponse = { ...issueTokens(), user: account.user };
  return ok(response);
}

/** Creates a new account with no expenses and no budget yet (onboarding sets it). */
export function register(request: MockRequest): MockResult {
  const parsed = RegisterInputSchema.safeParse(request.body);
  if (!parsed.success) return invalid(parsed.error.issues);
  const { password, ...profile } = parsed.data;
  if (db.account?.user.email === profile.email) {
    return fail(409, "EMAIL_TAKEN", "An account with this email already exists. Log in instead.");
  }
  // Notifications stay off until the user opts in (onboarding step A8 or Settings).
  const user = { id: newId("user"), ...profile, notifications: { ...DEFAULT_NOTIFICATIONS, budgetAlerts: false, dailyReminder: false } };
  db.account = { user, password };
  db.expenses = [];
  db.budgets = new Map();
  const response: AuthResponse = { ...issueTokens(), user };
  return ok(response);
}

/**
 * Refresh tokens are accepted as long as they look like ones this mock issues,
 * because the in-memory server forgets them on reload while SecureStore keeps them.
 */
export function refresh(request: MockRequest): MockResult {
  const token = (request.body as { refreshToken?: unknown } | null)?.refreshToken;
  if (typeof token !== "string" || !token.startsWith(REFRESH_PREFIX) || !db.account) {
    return fail(401, "INVALID_REFRESH_TOKEN", "Your session has ended. Log in again.");
  }
  return ok(issueTokens());
}

/** Always succeeds, so the response never reveals whether an email has an account. */
export function forgotPassword(request: MockRequest): MockResult {
  const parsed = ForgotPasswordInputSchema.safeParse(request.body);
  if (!parsed.success) return invalid(parsed.error.issues);
  return noContent();
}

export function getMe(): MockResult {
  return db.account ? ok(db.account.user) : fail(401, "UNAUTHORIZED", "Log in again.");
}

export function updateMe(request: MockRequest): MockResult {
  const parsed = UpdateMeInputSchema.safeParse(request.body);
  if (!parsed.success) return invalid(parsed.error.issues);
  if (!db.account) return fail(401, "UNAUTHORIZED", "Log in again.");
  const { notifications, ...rest } = parsed.data;
  const user = db.account.user;
  db.account.user = { ...user, ...rest, notifications: { ...user.notifications, ...notifications } };
  return ok(db.account.user);
}

/** In-app account deletion (Apple 5.1.1(v)): removes the account and all its data. */
export function deleteMe(): MockResult {
  db.account = null;
  db.expenses = [];
  db.budgets = new Map();
  db.accessTokens.clear();
  return noContent();
}
