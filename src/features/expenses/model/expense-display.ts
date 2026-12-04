import type { Expense } from "@/contracts/expense";
import { formatDayAndTime, formatRelativeDay } from "@/lib/date";
import { formatAmount } from "@/lib/money";

import { CATEGORY_META } from "./categories";

/**
 * Row text for an expense: the note (or category name) as the title, then
 * "Food · Today, 1:20 PM" (time only for today, as in the design) and "−18.50 LYD".
 */
export function describeExpense(expense: Expense, now: Date | string, timeZone: string, currency: string) {
  const { label, icon } = CATEGORY_META[expense.category];
  const day = formatRelativeDay(expense.occurredAt, now, timeZone);
  const when = day === "Today" ? formatDayAndTime(expense.occurredAt, now, timeZone) : day;
  return {
    icon,
    title: expense.note?.trim() || label,
    subtitle: `${label} · ${when}`,
    amount: formatAmount(expense.amountMinor, currency, { sign: "expense" }),
  };
}
