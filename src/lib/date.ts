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

/** Days left in the current month including today, in the given time zone. */
export function daysLeftInMonth(now: Date | string, timeZone: string): number {
  const today = toInstant(now).toZonedDateTimeISO(timeZone).toPlainDate();
  return today.daysInMonth - today.day + 1;
}
