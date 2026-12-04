import { Temporal } from "temporal-polyfill";

import { PutBudgetInputSchema, type Budget } from "@/contracts/budget";
import { MonthSchema } from "@/contracts/common";
import type { CategoryReport, CategoryTotal, ReportSummary, WeekTotal } from "@/contracts/report";
import { weekOfMonth } from "@/lib/date";

import { db } from "../db";
import { invalid, notFound, ok, type MockRequest, type MockResult } from "../http";
import { expensesInMonth, parseCategory, unknownCategory } from "./expenses";

/**
 * The budget for a month. A month without one copies the latest earlier
 * month's budget, so a new month starts with the same budget.
 */
export function budgetFor(month: string): number | null {
  const own = db.budgets.get(month);
  if (own !== undefined) return own;
  const earlier = [...db.budgets.keys()].filter((key) => key < month).sort();
  const last = earlier.at(-1);
  if (last === undefined) return null;
  const copied = db.budgets.get(last) ?? null;
  if (copied !== null) db.budgets.set(month, copied);
  return copied;
}

export function getBudget(request: MockRequest): MockResult {
  const month = MonthSchema.safeParse(request.params.month);
  if (!month.success) return invalid(month.error.issues);
  const amountMinor = budgetFor(month.data);
  if (amountMinor === null) return notFound("Budget");
  const budget: Budget = { month: month.data, amountMinor };
  return ok(budget);
}

/** PUT /budgets/:month. Only this and later months change; past reports keep their budget. */
export function putBudget(request: MockRequest): MockResult {
  const month = MonthSchema.safeParse(request.params.month);
  if (!month.success) return invalid(month.error.issues);
  const body = PutBudgetInputSchema.safeParse(request.body);
  if (!body.success) return invalid(body.error.issues);
  db.budgets.set(month.data, body.data.amountMinor);
  for (const key of db.budgets.keys()) if (key > month.data) db.budgets.set(key, body.data.amountMinor);
  const budget: Budget = { month: month.data, amountMinor: body.data.amountMinor };
  return ok(budget);
}

function categoryTotals(month: string): CategoryTotal[] {
  const totals = new Map<CategoryTotal["category"], CategoryTotal>();
  for (const expense of expensesInMonth(month)) {
    const total = totals.get(expense.category) ?? { category: expense.category, totalMinor: 0, count: 0 };
    total.totalMinor += expense.amountMinor;
    total.count += 1;
    totals.set(expense.category, total);
  }
  return [...totals.values()].sort((a, b) => b.totalMinor - a.totalMinor);
}

export function getSummary(request: MockRequest): MockResult {
  const month = MonthSchema.safeParse(request.query.month);
  if (!month.success) return invalid(month.error.issues);
  const byCategory = categoryTotals(month.data);
  const summary: ReportSummary = {
    month: month.data,
    budgetMinor: budgetFor(month.data) ?? 0,
    spentMinor: byCategory.reduce((sum, total) => sum + total.totalMinor, 0),
    byCategory,
  };
  return ok(summary);
}

export function getCategoryReport(request: MockRequest): MockResult {
  const month = MonthSchema.safeParse(request.query.month);
  if (!month.success) return invalid(month.error.issues);
  const category = parseCategory(request.params.name);
  if (!category) return unknownCategory();

  const timeZone = db.account?.user.timeZone ?? "UTC";
  const all = expensesInMonth(month.data);
  const items = all
    .filter((expense) => expense.category === category)
    .sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
  const spent = all.reduce((sum, expense) => sum + expense.amountMinor, 0);
  const totalMinor = items.reduce((sum, expense) => sum + expense.amountMinor, 0);

  const first = Temporal.PlainYearMonth.from(month.data).toPlainDate({ day: 1 });
  const weeks: WeekTotal[] = [1, 2, 3, 4].map((week) => ({
    week,
    start: first.add({ days: (week - 1) * 7 }).toString(),
    totalMinor: items.filter((expense) => weekOfMonth(expense.occurredAt, timeZone) === week).reduce((sum, expense) => sum + expense.amountMinor, 0),
  }));

  const report: CategoryReport = {
    month: month.data,
    category,
    totalMinor,
    count: items.length,
    share: spent > 0 ? totalMinor / spent : 0,
    weeks,
    items,
  };
  return ok(report);
}
