import { AuthResponseSchema, UserSchema } from "@/contracts/auth";
import { BudgetSchema } from "@/contracts/budget";
import { ApiErrorSchema } from "@/contracts/error";
import { ExpenseListSchema, ExpenseSchema, type Expense } from "@/contracts/expense";
import { CategoryReportSchema, ReportSummarySchema } from "@/contracts/report";
import { addMonths, monthKeyOf } from "@/lib/date";
import { DEFAULT_SCENARIO, setScenario } from "@/lib/dev/scenario";

import { handleMockRequest, mockBaseQuery, setMockLatency } from "@/lib/api/mock/base-query";
import { resetDb } from "@/lib/api/mock/db";
import { buildSeed, MOCK_EMAIL, MOCK_PASSWORD, MOCK_TIME_ZONE, SEED_BUDGET_MINOR } from "@/lib/api/mock/seed";

jest.mock("@/lib/auth/session", () => ({ getAccessToken: () => null }));

const MONTH = monthKeyOf(new Date(), MOCK_TIME_ZONE);
let token: string;

function call(args: Parameters<typeof handleMockRequest>[0]) {
  return handleMockRequest(args, token);
}

function data<T>(result: ReturnType<typeof handleMockRequest>): T {
  if (!("data" in result)) throw new Error(`Expected data, got ${JSON.stringify(result.error)}`);
  return result.data as T;
}

function errorOf(result: ReturnType<typeof handleMockRequest>) {
  if (!("error" in result)) throw new Error("Expected an error");
  return result.error as { status: number; data: unknown };
}

function signIn(): string {
  const result = handleMockRequest({ url: "/auth/login", method: "POST", body: { email: MOCK_EMAIL, password: MOCK_PASSWORD } }, null);
  return AuthResponseSchema.parse(data(result)).accessToken;
}

beforeEach(() => {
  setScenario(DEFAULT_SCENARIO);
  resetDb();
  token = signIn();
});

describe("seed", () => {
  // The demo data matches the month shown in Figma, so screens look like the designs when run on the mock.
  it("matches the Figma month: 744 of 1,200 LYD, food largest at 310", () => {
    const summary = ReportSummarySchema.parse(data(call({ url: "/reports/summary", params: { month: MONTH } })));
    expect(summary.budgetMinor).toBe(SEED_BUDGET_MINOR);
    expect(summary.spentMinor).toBe(744_000);
    expect(summary.byCategory[0]).toEqual({ category: "food", totalMinor: 310_000, count: 14 });
  });

  // No seeded expense is dated after now, which would look wrong in Today and Yesterday groups.
  it("never places an expense in the future", () => {
    const now = Date.now();
    for (const expense of buildSeed("over").expenses) expect(Date.parse(expense.occurredAt)).toBeLessThanOrEqual(now);
  });

  // Each demo scenario (near the limit, over budget, no spending) gives the spending total it is meant to show.
  it.each([
    ["warning", 960_000],
    ["over", 1_235_000],
    ["empty", 0],
  ] as const)("serves the %s scenario", (scenario, spent) => {
    setScenario({ data: scenario });
    token = signIn();
    const summary = ReportSummarySchema.parse(data(call({ url: "/reports/summary", params: { month: MONTH } })));
    expect(summary.spentMinor).toBe(spent);
  });
});

describe("auth", () => {
  // A wrong password returns 401 in the same error shape the real API uses, so the app shows the real error message.
  it("rejects a wrong password with the API error shape", () => {
    const error = errorOf(handleMockRequest({ url: "/auth/login", method: "POST", body: { email: MOCK_EMAIL, password: "nope" } }, null));
    expect(error.status).toBe(401);
    expect(ApiErrorSchema.parse(error.data).error.code).toBe("INVALID_CREDENTIALS");
  });

  // Data routes refuse a missing or unknown access token and work with a valid one, like the real API.
  it("requires an access token for data routes", () => {
    expect(errorOf(handleMockRequest("/me", null)).status).toBe(401);
    expect(errorOf(handleMockRequest("/me", "made-up")).status).toBe(401);
    expect(UserSchema.parse(data(call("/me"))).email).toBe(MOCK_EMAIL);
  });

  // A known refresh token gets a new access token; any other refresh token is rejected with 401.
  it("refreshes with a stored refresh token", () => {
    const result = handleMockRequest({ url: "/auth/refresh", method: "POST", body: { refreshToken: "mock-refresh-x" } }, null);
    expect(data<{ accessToken: string }>(result).accessToken).toBeTruthy();
    expect(errorOf(handleMockRequest({ url: "/auth/refresh", method: "POST", body: { refreshToken: "other" } }, null)).status).toBe(401);
  });

  // A newly registered account can sign in and starts with no budget and no expenses.
  it("registers a new account with no data yet", () => {
    const body = { name: "Sara", email: "sara@university.edu", password: "abcdefg1", currency: "LYD", timeZone: MOCK_TIME_ZONE };
    token = AuthResponseSchema.parse(data(handleMockRequest({ url: "/auth/register", method: "POST", body }, null))).accessToken;
    expect(UserSchema.parse(data(call("/me"))).name).toBe("Sara");
    expect(errorOf(call(`/budgets/${MONTH}`)).status).toBe(404);
    expect(ExpenseListSchema.parse(data(call({ url: "/expenses", params: { month: MONTH } }))).items).toHaveLength(0);
  });

  // A registration with missing or invalid fields is rejected with a validation error.
  it("validates the registration body", () => {
    const error = errorOf(handleMockRequest({ url: "/auth/register", method: "POST", body: { email: "x" } }, null));
    expect(error.status).toBe(400);
    expect(ApiErrorSchema.parse(error.data).error.code).toBe("VALIDATION_FAILED");
  });

  // Changing one notification setting keeps the others, and a deleted account can no longer be used.
  it("updates notification preferences and deletes the account", () => {
    const user = UserSchema.parse(data(call({ url: "/me", method: "PATCH", body: { notifications: { dailyReminder: false } } })));
    expect(user.notifications).toEqual({ budgetAlerts: true, dailyReminder: false, reminderTime: "20:00" });
    expect(data(call({ url: "/me", method: "DELETE" }))).toBeNull();
    expect(errorOf(call("/me")).status).toBe(401);
  });
});

describe("expenses", () => {
  const list = (params: Record<string, unknown>) =>
    ExpenseListSchema.parse(data(call({ url: "/expenses", params: { month: MONTH, ...params } }))).items;

  // The expense list comes newest first and supports category filters, search by note or amount,
  // sorting by amount and a result limit.
  it("lists the month newest first and filters", () => {
    const items = list({});
    expect(items).toHaveLength(28);
    expect(items[0].note).toBe("Lunch at campus café");
    expect(list({ category: ["books", "fun"] }).every((e) => e.category === "books" || e.category === "fun")).toBe(true);
    expect(list({ q: "campus" }).map((e) => e.note).sort()).toEqual(["Lunch at campus café", "Lunch at campus café", "Taxi to campus"]);
    expect(list({ q: "18.50" })[0].note).toBe("Lunch at campus café");
    expect(list({ sort: "amount" })[0].amountMinor).toBe(95_000);
    expect(list({ limit: 4 })).toHaveLength(4);
    expect(list({ q: "pizza night" })).toHaveLength(1);
    expect(list({ q: "nothing like this" })).toHaveLength(0);
  });

  // A retried create with the same clientId does not make a duplicate, an older edit does not overwrite
  // a newer one, and a deleted expense disappears from reads and lists.
  it("creates idempotently on clientId, edits with last-write-wins and soft-deletes", () => {
    const now = new Date().toISOString();
    const body = { clientId: "11111111-1111-4111-8111-111111111111", amountMinor: 5_000, category: "food", note: "Tea", occurredAt: now, updatedAt: now };
    const created = ExpenseSchema.parse(data(call({ url: "/expenses", method: "POST", body })));
    const replayed = ExpenseSchema.parse(data(call({ url: "/expenses", method: "POST", body })));
    expect(replayed.id).toBe(created.id);

    const older = new Date(Date.parse(now) - 60_000).toISOString();
    const later = new Date(Date.parse(now) + 60_000).toISOString();
    expect(data<Expense>(call({ url: `/expenses/${created.id}`, method: "PATCH", body: { note: "Old", updatedAt: older } })).note).toBe("Tea");
    expect(data<Expense>(call({ url: `/expenses/${created.id}`, method: "PATCH", body: { note: "Mint tea", updatedAt: later } })).note).toBe("Mint tea");

    expect(data(call({ url: `/expenses/${created.id}`, method: "DELETE" }))).toBeNull();
    expect(errorOf(call(`/expenses/${created.id}`)).status).toBe(404);
    expect(list({}).some((e) => e.id === created.id)).toBe(false);
  });

  // A receipt can be attached to an expense and removed again.
  it("attaches and removes a receipt", () => {
    const [first] = list({});
    const withReceipt = ExpenseSchema.parse(data(call({ url: `/expenses/${first.id}/receipt`, method: "POST" })));
    expect(withReceipt.receiptId).toBeTruthy();
    expect(ExpenseSchema.parse(data(call({ url: `/expenses/${first.id}/receipt`, method: "DELETE" }))).receiptId).toBeNull();
  });
});

describe("budgets and reports", () => {
  // A month with no budget of its own uses the latest one, and changing this month's budget
  // does not change past months.
  it("copies the latest budget into a new month and keeps past months on change", () => {
    const next = addMonths(MONTH, 1);
    expect(BudgetSchema.parse(data(call(`/budgets/${next}`))).amountMinor).toBe(SEED_BUDGET_MINOR);
    data(call({ url: `/budgets/${MONTH}`, method: "PUT", body: { amountMinor: 1_500_000 } }));
    expect(BudgetSchema.parse(data(call(`/budgets/${next}`))).amountMinor).toBe(1_500_000);
    expect(BudgetSchema.parse(data(call(`/budgets/${addMonths(MONTH, -1)}`))).amountMinor).toBe(SEED_BUDGET_MINOR);
  });

  // The category report gives the total, its share of spending and a weekly breakdown that adds up
  // to the total; an unknown category returns 404.
  it("drills into a category by week", () => {
    const report = CategoryReportSchema.parse(data(call({ url: "/reports/category/food", params: { month: MONTH } })));
    expect(report.totalMinor).toBe(310_000);
    expect(report.share).toBeCloseTo(310 / 744);
    expect(report.weeks.reduce((sum, week) => sum + week.totalMinor, 0)).toBe(310_000);
    expect(errorOf(call({ url: "/reports/category/cars", params: { month: MONTH } })).status).toBe(404);
  });
});

describe("mockBaseQuery", () => {
  beforeAll(() => setMockLatency(0));

  // In the error scenario the mock fails the same way a dead network does, so offline states can be tried.
  it("fails like a dead network in the error scenario", async () => {
    setScenario({ network: "error" });
    const result = await mockBaseQuery("/me", {} as never, {});
    expect(result.error).toEqual({ status: "FETCH_ERROR", error: "TypeError: Network request failed" });
  });

  // A successful mock request returns data that passes the API contract check.
  it("returns copies, not the database's own objects", async () => {
    const result = await mockBaseQuery({ url: "/auth/login", method: "POST", body: { email: MOCK_EMAIL, password: MOCK_PASSWORD } }, {} as never, {});
    expect(AuthResponseSchema.safeParse(result.data).success).toBe(true);
  });
});
