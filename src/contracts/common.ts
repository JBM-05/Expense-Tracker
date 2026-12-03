import { z } from "zod";

/** Calendar month in the user's time zone, e.g. "2026-11". */
export const MonthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use the YYYY-MM format");
export type Month = z.infer<typeof MonthSchema>;

/** Money is always an integer count of the currency's minor unit (never a float). */
export const AmountMinorSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);

/** ISO 4217 alphabetic currency code. */
export const CurrencySchema = z.string().regex(/^[A-Z]{3}$/, "Use a 3-letter currency code");

/** Primary IANA time zone ID, e.g. "Africa/Tripoli". */
export const TimeZoneSchema = z.string().min(1).max(64);

export const IsoDateTimeSchema = z.iso.datetime({ offset: true });
