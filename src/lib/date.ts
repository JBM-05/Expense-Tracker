/**
 * Date helpers. Expenses are stored as UTC instants; months, "days left" and
 * budget alerts are always computed in the user's IANA time zone, so a purchase
 * at 23:30 on the last day of the month lands in the right month.
 */
import { Temporal } from "temporal-polyfill";

export type MonthKey = `${number}-${string}`;

function toInstant(at: Date | string): Temporal.Instant {
  return Temporal.Instant.from(typeof at === "string" ? at : at.toISOString());
}

/** The "YYYY-MM" month an instant falls in, in the given time zone. */
export function monthKeyOf(at: Date | string, timeZone: string): MonthKey {
  return toInstant(at).toZonedDateTimeISO(timeZone).toPlainDate().toPlainYearMonth().toString() as MonthKey;
}

/** UTC bounds [start, end) of a month in the given time zone, as ISO strings. */
export function monthRange(month: string, timeZone: string): { start: string; end: string } {
  const first = Temporal.PlainYearMonth.from(month).toPlainDate({ day: 1 });
  const start = first.toZonedDateTime({ timeZone }).toInstant();
  const end = first.add({ months: 1 }).toZonedDateTime({ timeZone }).toInstant();
  return { start: start.toString(), end: end.toString() };
}

/** Shifts a "YYYY-MM" month by n months. */
export function addMonths(month: string, n: number): MonthKey {
  return Temporal.PlainYearMonth.from(month).add({ months: n }).toString() as MonthKey;
}

/** Number of days in a "YYYY-MM" month. */
export function daysInMonth(month: string): number {
  return Temporal.PlainYearMonth.from(month).daysInMonth;
}

/** Days left in the current month including today, in the given time zone. */
export function daysLeftInMonth(now: Date | string, timeZone: string): number {
  const today = toInstant(now).toZonedDateTimeISO(timeZone).toPlainDate();
  return today.daysInMonth - today.day + 1;
}

/*
 * Display formatting. The app is English-only for now, so names come from fixed
 * tables instead of Intl: Hermes and Node disagree on details such as the narrow
 * no-break space ICU puts before "PM", and tests must match the device.
 */
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT_MONTHS = MONTH_NAMES.map((name) => name.slice(0, 3));
const SHORT_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function zoned(at: Date | string, timeZone: string): Temporal.ZonedDateTime {
  return toInstant(at).toZonedDateTimeISO(timeZone);
}

/** "November" for "2026-11". */
export function monthName(month: string): string {
  return MONTH_NAMES[Temporal.PlainYearMonth.from(month).month - 1];
}

/** "1:20 PM" in the given time zone. */
export function formatTime(at: Date | string, timeZone: string): string {
  const { hour, minute } = zoned(at, timeZone);
  const suffix = hour < 12 ? "AM" : "PM";
  return `${hour % 12 === 0 ? 12 : hour % 12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

/** "Sat, 8 Nov". */
export function formatShortDate(at: Date | string, timeZone: string): string {
  const date = zoned(at, timeZone);
  return `${SHORT_WEEKDAYS[date.dayOfWeek - 1]}, ${date.day} ${SHORT_MONTHS[date.month - 1]}`;
}

/** Whole local days between two instants: 0 = same day, 1 = yesterday. */
function daysAgo(at: Date | string, now: Date | string, timeZone: string): number {
  return zoned(at, timeZone).toPlainDate().until(zoned(now, timeZone).toPlainDate()).days;
}

/** "Today", "Yesterday" or "Sat, 8 Nov". */
export function formatRelativeDay(at: Date | string, now: Date | string, timeZone: string): string {
  const days = daysAgo(at, now, timeZone);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return formatShortDate(at, timeZone);
}

/** "Today, 1:20 PM" or "Sat, 8 Nov, 1:20 PM". */
export function formatDayAndTime(at: Date | string, now: Date | string, timeZone: string): string {
  return `${formatRelativeDay(at, now, timeZone)}, ${formatTime(at, timeZone)}`;
}

export type DayGroup = { key: string; label: string };

/**
 * Section of the grouped expense list: Today, Yesterday, Earlier this week
 * (2–6 days ago), then one section per day ("Sat, 8 Nov").
 */
export function dayGroupOf(at: Date | string, now: Date | string, timeZone: string): DayGroup {
  const days = daysAgo(at, now, timeZone);
  if (days <= 0) return { key: "today", label: "Today" };
  if (days === 1) return { key: "yesterday", label: "Yesterday" };
  if (days < 7) return { key: "week", label: "Earlier this week" };
  return { key: zoned(at, timeZone).toPlainDate().toString(), label: formatShortDate(at, timeZone) };
}

/** Week of the month used by reports: days 1–7 → 1, 8–14 → 2, 15–21 → 3, 22 to the end → 4. */
export function weekOfMonth(at: Date | string, timeZone: string): 1 | 2 | 3 | 4 {
  return Math.min(4, Math.ceil(zoned(at, timeZone).day / 7)) as 1 | 2 | 3 | 4;
}

/** "Good morning" before noon, "Good afternoon" until 18:00, then "Good evening". */
export function greeting(now: Date | string, timeZone: string): string {
  const { hour } = zoned(now, timeZone);
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
