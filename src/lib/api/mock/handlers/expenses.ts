import { CATEGORIES, CategorySchema, type Category } from "@/contracts/categories";
import { CreateExpenseInputSchema, ExpenseSortSchema, UpdateExpenseInputSchema, type Expense } from "@/contracts/expense";
import { MonthSchema } from "@/contracts/common";
import { monthRange } from "@/lib/date";
import { amountToInputText } from "@/lib/money";

import { db, newId } from "../db";
import { fail, invalid, noContent, notFound, ok, type MockRequest, type MockResult } from "../http";

function timeZone(): string {
  return db.account?.user.timeZone ?? "UTC";
}

function currency(): string {
  return db.account?.user.currency ?? "LYD";
}

/** Live (not deleted) expenses whose local month is `month`. */
export function expensesInMonth(month: string): Expense[] {
  const { start, end } = monthRange(month, timeZone());
  const from = Date.parse(start);
  const to = Date.parse(end);
  return db.expenses.filter((expense) => {
    const at = Date.parse(expense.occurredAt);
    return !expense.deletedAt && at >= from && at < to;
  });
}

function matchesSearch(expense: Expense, q: string): boolean {
  const needle = q.toLowerCase();
  return (
    (expense.note ?? "").toLowerCase().includes(needle) ||
    expense.category.includes(needle) ||
    amountToInputText(expense.amountMinor, currency()).includes(needle)
  );
}

const byNewest = (a: Expense, b: Expense) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt);

/** GET /expenses?month=&category=food,books&q=&sort=&limit= */
export function listExpenses(request: MockRequest): MockResult {
  const month = MonthSchema.safeParse(request.query.month);
  if (!month.success) return invalid(month.error.issues);

  const categories = (request.query.category ?? "")
    .split(",")
    .filter((value): value is Category => (CATEGORIES as readonly string[]).includes(value));
  const sort = ExpenseSortSchema.catch("newest").parse(request.query.sort);
  const q = request.query.q?.trim() ?? "";
  const limit = Number(request.query.limit) || undefined;

  let items = expensesInMonth(month.data);
  if (categories.length > 0) items = items.filter((expense) => categories.includes(expense.category));
  if (q) items = items.filter((expense) => matchesSearch(expense, q));
  items.sort(byNewest);
  if (sort === "oldest") items.reverse();
  if (sort === "amount") items.sort((a, b) => b.amountMinor - a.amountMinor);
  return ok({ items: limit ? items.slice(0, limit) : items });
}

function findLive(id: string): Expense | undefined {
  return db.expenses.find((expense) => expense.id === id && !expense.deletedAt);
}

export function getExpense(request: MockRequest): MockResult {
  const expense = findLive(request.params.id);
  return expense ? ok(expense) : notFound("Expense");
}

/** POST /expenses. Idempotent on clientId, so a replayed offline create returns the first one. */
export function createExpense(request: MockRequest): MockResult {
  const parsed = CreateExpenseInputSchema.safeParse(request.body);
  if (!parsed.success) return invalid(parsed.error.issues);
  const existing = db.expenses.find((expense) => expense.clientId === parsed.data.clientId);
  if (existing) return ok(existing);

  const expense: Expense = { id: newId("exp"), ...parsed.data, deletedAt: null, receiptId: null };
  db.expenses.push(expense);
  return ok(expense);
}

/** PATCH /expenses/:id. Last write wins on updatedAt; an older edit is ignored. */
export function updateExpense(request: MockRequest): MockResult {
  const parsed = UpdateExpenseInputSchema.safeParse(request.body);
  if (!parsed.success) return invalid(parsed.error.issues);
  const expense = findLive(request.params.id);
  if (!expense) return notFound("Expense");
  if (Date.parse(parsed.data.updatedAt) >= Date.parse(expense.updatedAt)) Object.assign(expense, parsed.data);
  return ok(expense);
}

/** DELETE /expenses/:id. Soft delete; the server purges after 30 days. */
export function deleteExpense(request: MockRequest): MockResult {
  const expense = findLive(request.params.id);
  if (!expense) return notFound("Expense");
  expense.deletedAt = new Date().toISOString();
  return noContent();
}

/** POST /expenses/:id/receipt. The real API takes a multipart upload; the mock only records one. */
export function attachReceipt(request: MockRequest): MockResult {
  const expense = findLive(request.params.id);
  if (!expense) return notFound("Expense");
  expense.receiptId = newId("rcpt");
  expense.updatedAt = new Date().toISOString();
  return ok(expense);
}

export function removeReceipt(request: MockRequest): MockResult {
  const expense = findLive(request.params.id);
  if (!expense) return notFound("Expense");
  expense.receiptId = null;
  expense.updatedAt = new Date().toISOString();
  return ok(expense);
}

export function parseCategory(value: string): Category | null {
  const parsed = CategorySchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export const unknownCategory = () => fail(404, "NOT_FOUND", "Category not found.");
