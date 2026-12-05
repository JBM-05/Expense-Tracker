import type { Expense, ExpenseSort } from "@/contracts/expense";
import { addMonths, dayGroupOf, formatShortDate, formatTime, monthName } from "@/lib/date";
import { formatAmount } from "@/lib/money";

import { CATEGORY_META } from "./categories";
import { describeExpense } from "./expense-display";

export type ExpenseRowText = ReturnType<typeof describeExpense>;

export type ExpenseListItem =
  | { type: "header"; key: string; label: string; total: string | null; accessibilityLabel: string }
  | { type: "row"; key: string; expense: Expense; row: ExpenseRowText; first: boolean; last: boolean };

/**
 * Flattens expenses into the Figma C1 list: a "TODAY · −28.50 LYD" header per day
 * group, then that group's rows inside one card. Sorting by amount drops the day
 * groups (they would repeat), so each row shows its full date instead.
 * Returns the items and the header indices for sticky headers.
 */
export function buildExpenseList(
  expenses: Expense[],
  { sort, now, timeZone, currency }: { sort: ExpenseSort; now: Date | string; timeZone: string; currency: string },
): { items: ExpenseListItem[]; stickyHeaderIndices: number[] } {
  const rowText = (expense: Expense, when: string): ExpenseRowText => ({
    ...describeExpense(expense, now, timeZone, currency),
    subtitle: `${CATEGORY_META[expense.category].label} · ${when}`,
  });

  if (sort === "amount") {
    const items: ExpenseListItem[] = expenses.map((expense, index) => ({
      type: "row",
      key: expense.id,
      expense,
      row: rowText(expense, formatShortDate(expense.occurredAt, timeZone)),
      first: index === 0,
      last: index === expenses.length - 1,
    }));
    return { items, stickyHeaderIndices: [] };
  }

  // The API already sorted by date, so groups are consecutive.
  const groups: { key: string; label: string; expenses: Expense[] }[] = [];
  for (const expense of expenses) {
    const group = dayGroupOf(expense.occurredAt, now, timeZone);
    const last = groups.at(-1);
    if (last?.key === group.key) last.expenses.push(expense);
    else groups.push({ ...group, expenses: [expense] });
  }

  const items: ExpenseListItem[] = [];
  const stickyHeaderIndices: number[] = [];
  for (const group of groups) {
    const totalMinor = group.expenses.reduce((sum, expense) => sum + expense.amountMinor, 0);
    stickyHeaderIndices.push(items.length);
    items.push({
      type: "header",
      key: `header-${group.key}`,
      label: group.label,
      // Figma C1: day headers carry the day's total; "Earlier this week" spans several days and has none.
      total: group.key === "week" ? null : formatAmount(totalMinor, currency, { sign: "expense" }),
      accessibilityLabel: `${group.label}, ${formatAmount(totalMinor, currency)} spent`,
    });
    group.expenses.forEach((expense, index) => {
      // The header already names the day, except for "Earlier this week", which spans several.
      const when = group.key === "week" ? formatShortDate(expense.occurredAt, timeZone) : formatTime(expense.occurredAt, timeZone);
      items.push({
        type: "row",
        key: expense.id,
        expense,
        row: rowText(expense, when),
        first: index === 0,
        last: index === group.expenses.length - 1,
      });
    });
  }
  return { items, stickyHeaderIndices };
}

export type DateRange = "thisMonth" | "lastMonth" | "custom";

/** Which C2 date-range option a selected month corresponds to (null means the current month). */
export function rangeOf(selectedMonth: string | null, currentMonth: string): DateRange {
  if (selectedMonth === null || selectedMonth === currentMonth) return "thisMonth";
  if (selectedMonth === addMonths(currentMonth, -1)) return "lastMonth";
  return "custom";
}

/** "This month", "Last month" or "September 2026". */
export function rangeLabel(month: string, currentMonth: string): string {
  const range = rangeOf(month, currentMonth);
  if (range === "thisMonth") return "This month";
  if (range === "lastMonth") return "Last month";
  return `${monthName(month)} ${month.slice(0, 4)}`;
}
