/**
 * Fake data for the mock API, taken from the Figma screens: Jamal, a 1,200 LYD
 * monthly budget and 744 LYD spent (62%), with Food the largest category (310 LYD,
 * 14 expenses). Dates are placed relative to "now" so Today/Yesterday grouping
 * and "days left" look right whenever the app runs.
 *
 * Test account for the mock API only (never a real credential):
 *   email:    jamal@university.edu
 *   password: pocketwise1
 * Any other password is rejected, which shows the Figma "Log in – error" state.
 */
import { Temporal } from "temporal-polyfill";

import type { NotificationPrefs, User } from "@/contracts/auth";
import type { Category } from "@/contracts/categories";
import type { Expense } from "@/contracts/expense";
import type { DataScenario } from "@/lib/dev/scenario";

import { addMonths, monthKeyOf } from "@/lib/date";

export const MOCK_EMAIL = "jamal@university.edu";
export const MOCK_PASSWORD = "pocketwise1";
export const MOCK_TIME_ZONE = "Africa/Tripoli";
const CURRENCY = "LYD";
/** LYD has 3 minor digits (ISO 4217). */
const LYD = 1000;

export const DEFAULT_NOTIFICATIONS: NotificationPrefs = { budgetAlerts: true, dailyReminder: true, reminderTime: "20:00" };

export function seedUser(): User {
  return {
    id: "user_1",
    name: "Jamal M.",
    email: MOCK_EMAIL,
    currency: CURRENCY,
    timeZone: MOCK_TIME_ZONE,
    notifications: { ...DEFAULT_NOTIFICATIONS },
  };
}

type SeedItem = {
  note: string;
  category: Category;
  amount: number;
  /** Fixed placement: days before today and local time. Unplaced items spread over the month. */
  daysAgo?: number;
  time?: string;
};

/** The current month as drawn in Figma: 744 LYD across 5 categories. */
const NORMAL_MONTH: SeedItem[] = [
  { note: "Lunch at campus café", category: "food", amount: 18.5, daysAgo: 0, time: "13:20" },
  { note: "Bus pass top-up", category: "transport", amount: 10, daysAgo: 0, time: "08:05" },
  { note: "Data Structures textbook", category: "books", amount: 95, daysAgo: 1, time: "16:45" },
  { note: "Coffee & croissant", category: "food", amount: 7, daysAgo: 1, time: "09:10" },
  { note: "Cinema with friends", category: "fun", amount: 30, daysAgo: 3, time: "19:30" },
  { note: "Phone bill", category: "bills", amount: 45, daysAgo: 4, time: "11:00" },
  { note: "Groceries", category: "food", amount: 42.5, daysAgo: 5, time: "18:15" },
  // Spread over the earlier days of the month.
  { note: "Shawarma with roommates", category: "food", amount: 22 },
  { note: "Breakfast at the canteen", category: "food", amount: 15 },
  { note: "Groceries", category: "food", amount: 25 },
  { note: "Pizza night", category: "food", amount: 18 },
  { note: "Groceries", category: "food", amount: 30 },
  { note: "Juice and snacks", category: "food", amount: 12.5 },
  { note: "Lunch at campus café", category: "food", amount: 20 },
  { note: "Family dinner out", category: "food", amount: 27.5 },
  { note: "Groceries", category: "food", amount: 24 },
  { note: "Coffee before exam", category: "food", amount: 19.5 },
  { note: "Weekly market", category: "food", amount: 28.5 },
  { note: "Notebook set", category: "books", amount: 25 },
  { note: "Printing lecture notes", category: "books", amount: 30 },
  { note: "Taxi to campus", category: "transport", amount: 15 },
  { note: "Taxi home", category: "transport", amount: 18 },
  { note: "Monthly bus pass", category: "transport", amount: 60 },
  { note: "Fuel share", category: "transport", amount: 17 },
  { note: "Bowling", category: "fun", amount: 25 },
  { note: "Football pitch rental", category: "fun", amount: 22 },
  { note: "Concert ticket", category: "fun", amount: 20 },
  { note: "Internet share", category: "bills", amount: 22 },
];

/** Adds 216 LYD: 960 of 1,200 spent (80%). */
const WARNING_EXTRA: SeedItem[] = [
  { note: "Laptop charger", category: "other", amount: 120, daysAgo: 2, time: "15:00" },
  { note: "Weekend trip to Sabratha", category: "fun", amount: 96, daysAgo: 2, time: "10:30" },
];

/** Adds another 275 LYD: 1,235 of 1,200 spent (103%). */
const OVER_EXTRA: SeedItem[] = [
  { note: "Laptop repair", category: "other", amount: 200, daysAgo: 1, time: "12:00" },
  { note: "Birthday dinner", category: "food", amount: 75, daysAgo: 0, time: "07:30" },
];

/** Last month, for "Last month" filters and month comparison: 1,052 LYD. */
const PREVIOUS_MONTH: SeedItem[] = [
  { note: "Groceries", category: "food", amount: 48 },
  { note: "Lunch at campus café", category: "food", amount: 18.5 },
  { note: "Groceries", category: "food", amount: 52 },
  { note: "Shawarma", category: "food", amount: 14 },
  { note: "Coffee & croissant", category: "food", amount: 7 },
  { note: "Groceries", category: "food", amount: 61.5 },
  { note: "Restaurant with friends", category: "food", amount: 45 },
  { note: "Calculus textbook", category: "books", amount: 110 },
  { note: "Printing", category: "books", amount: 12 },
  { note: "Monthly bus pass", category: "transport", amount: 60 },
  { note: "Taxi to airport", category: "transport", amount: 55 },
  { note: "Fuel share", category: "transport", amount: 20 },
  { note: "Cinema", category: "fun", amount: 25 },
  { note: "Gaming subscription", category: "fun", amount: 35 },
  { note: "Phone bill", category: "bills", amount: 45 },
  { note: "Internet share", category: "bills", amount: 22 },
  { note: "Headphones", category: "other", amount: 180 },
  { note: "Gym membership", category: "fun", amount: 90 },
  { note: "Haircut", category: "other", amount: 25 },
  { note: "Gift for sister", category: "other", amount: 121.5 },
];

export const SEED_BUDGET_MINOR = 1200 * LYD;

/** Deterministic, valid v4-shaped UUID for seed data. */
function seedUuid(n: number): string {
  return `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
}

function toExpense(item: SeedItem, n: number, occurredAt: Temporal.Instant): Expense {
  const iso = occurredAt.toString();
  return {
    id: `exp_seed_${n}`,
    clientId: seedUuid(n),
    amountMinor: Math.round(item.amount * LYD),
    category: item.category,
    note: item.note,
    occurredAt: iso,
    updatedAt: iso,
    deletedAt: null,
    receiptId: n === 0 ? "rcpt_seed_0" : null,
  };
}

/**
 * Places items in a month. Fixed items go `daysAgo` before today at their local
 * time (never in the future); the rest spread over the days before the fixed ones.
 */
function placeMonth(items: SeedItem[], month: string, now: Temporal.ZonedDateTime, firstId: number): Expense[] {
  const isCurrent = monthKeyOf(now.toInstant().toString(), now.timeZoneId) === month;
  const first = Temporal.PlainYearMonth.from(month).toPlainDate({ day: 1 });
  const lastDay = isCurrent ? now.day : first.daysInMonth;
  // Unplaced items go on days 1 .. (lastDay - 6) when there is room, so the
  // recent days keep the Figma items.
  const spreadDays = Math.max(1, isCurrent ? lastDay - 6 : lastDay);
  let spreadIndex = 0;

  return items.map((item, index) => {
    let date: Temporal.PlainDate;
    let time: Temporal.PlainTime;
    if (isCurrent && item.daysAgo !== undefined) {
      date = now.toPlainDate().subtract({ days: Math.min(item.daysAgo, now.day - 1) });
      time = Temporal.PlainTime.from(item.time ?? "12:00");
    } else {
      date = first.add({ days: (spreadIndex * 3) % spreadDays });
      time = Temporal.PlainTime.from({ hour: 9 + ((spreadIndex * 5) % 11), minute: (spreadIndex * 17) % 60 });
      spreadIndex += 1;
    }
    let at = date.toZonedDateTime({ timeZone: now.timeZoneId, plainTime: time });
    if (Temporal.ZonedDateTime.compare(at, now) > 0) at = now.subtract({ minutes: 5 * (index + 1) });
    return toExpense(item, firstId + index, at.toInstant());
  });
}

export type SeedData = {
  user: User;
  budgets: Map<string, number>;
  expenses: Expense[];
};

/** Builds the account, budgets and expenses for a data scenario at the given time. */
export function buildSeed(scenario: DataScenario, nowIso: string = Temporal.Now.instant().toString()): SeedData {
  const now = Temporal.Instant.from(nowIso).toZonedDateTimeISO(MOCK_TIME_ZONE);
  const month = monthKeyOf(nowIso, MOCK_TIME_ZONE);
  const previous = addMonths(month, -1);

  const currentItems =
    scenario === "empty"
      ? []
      : scenario === "warning"
        ? [...NORMAL_MONTH, ...WARNING_EXTRA]
        : scenario === "over"
          ? [...NORMAL_MONTH, ...WARNING_EXTRA, ...OVER_EXTRA]
          : NORMAL_MONTH;

  const expenses = [...placeMonth(currentItems, month, now, 0), ...placeMonth(PREVIOUS_MONTH, previous, now, 1000)];

  return {
    user: seedUser(),
    budgets: new Map([
      [previous, SEED_BUDGET_MINOR],
      [month, SEED_BUDGET_MINOR],
    ]),
    expenses,
  };
}
