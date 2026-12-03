import { z } from "zod";

import { CategorySchema } from "./categories";
import { AmountMinorSchema, MonthSchema } from "./common";
import { ExpenseSchema } from "./expense";

/** Calendar date in the user's time zone, e.g. "2026-11-08". */
export const PlainDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use the YYYY-MM-DD format");

export const CategoryTotalSchema = z.object({
  category: CategorySchema,
  totalMinor: AmountMinorSchema,
  count: z.number().int().nonnegative(),
});
export type CategoryTotal = z.infer<typeof CategoryTotalSchema>;

/** GET /reports/summary?month= — the budget, what was spent and the split by category. */
export const ReportSummarySchema = z.object({
  month: MonthSchema,
  budgetMinor: AmountMinorSchema,
  spentMinor: AmountMinorSchema,
  /** Sorted by total, largest first. Categories with no spending are left out. */
  byCategory: z.array(CategoryTotalSchema),
});
export type ReportSummary = z.infer<typeof ReportSummarySchema>;

/** One week of a month: days 1–7, 8–14, 15–21 and 22 to the end. */
export const WeekTotalSchema = z.object({
  week: z.number().int().min(1).max(4),
  start: PlainDateSchema,
  totalMinor: AmountMinorSchema,
});
export type WeekTotal = z.infer<typeof WeekTotalSchema>;

/** GET /reports/category/:name?month= — the drill-down for one category. */
export const CategoryReportSchema = CategoryTotalSchema.extend({
  month: MonthSchema,
  /** Share of the month's spending, 0–1. */
  share: z.number().min(0).max(1),
  weeks: z.array(WeekTotalSchema).length(4),
  /** Newest first. */
  items: z.array(ExpenseSchema),
});
export type CategoryReport = z.infer<typeof CategoryReportSchema>;
