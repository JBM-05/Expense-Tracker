import { daysInMonth } from "@/lib/date";
import { minorUnitDigits } from "@/lib/money";

/** Whole-currency quick picks from the design (A7, E2). */
export const BUDGET_QUICK_PICKS = [800, 1_000, 1_200, 1_500] as const;

/** Budget per day of the month, rounded to a whole currency unit ("≈ 40 LYD a day"). */
export function budgetPerDayMinor(amountMinor: number, month: string, currency: string): number {
  const unit = 10 ** minorUnitDigits(currency);
  return Math.round(amountMinor / daysInMonth(month) / unit) * unit;
}
