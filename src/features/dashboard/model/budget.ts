import { daysInMonth } from "@/lib/date";
import { formatWholeAmount, minorUnitDigits } from "@/lib/money";

/** Whole-currency quick picks from the design (A7, E2). */
export const BUDGET_QUICK_PICKS = [800, 1_000, 1_200, 1_500] as const;

/** Share of the budget at which the warning banner appears (Figma F1, "Alert me at 80%"). */
export const BUDGET_WARNING_RATIO = 0.8;

/** Budget per day of the month, rounded to a whole currency unit ("≈ 40 LYD a day"). */
export function budgetPerDayMinor(amountMinor: number, month: string, currency: string): number {
  const unit = 10 ** minorUnitDigits(currency);
  return Math.round(amountMinor / daysInMonth(month) / unit) * unit;
}

export type BudgetBanner = { tone: "warning" | "danger"; title: string; message: string };

/**
 * Which budget state the dashboard shows: normal, the F1 warning from 80% used,
 * or F2 over budget. Spending exactly the budget is still a warning (0 left), not "0 over".
 */
export function budgetStatus(budgetMinor: number, spentMinor: number, daysLeft: number, currency: string): { level: "normal" | "warning" | "over"; banner: BudgetBanner | null } {
  if (budgetMinor <= 0) return { level: "normal", banner: null };
  const whole = (minor: number) => formatWholeAmount(minor, currency);
  const days = daysLeft === 1 ? "today" : `the next ${daysLeft} days`;

  if (spentMinor > budgetMinor) {
    const rest = daysLeft === 1 ? "today" : `the last ${daysLeft} days`;
    return {
      level: "over",
      banner: {
        tone: "danger",
        title: `You’re ${whole(spentMinor - budgetMinor)} over budget`,
        message: `Try to keep ${rest} to essentials, or raise your budget in Profile.`,
      },
    };
  }
  if (spentMinor >= budgetMinor * BUDGET_WARNING_RATIO) {
    const leftMinor = budgetMinor - spentMinor;
    const unit = 10 ** minorUnitDigits(currency);
    // Rounded down, so following the advice never ends over budget.
    const perDay = formatWholeAmount(Math.floor(leftMinor / Math.max(daysLeft, 1) / unit) * unit, currency);
    return {
      level: "warning",
      banner: {
        tone: "warning",
        title: `${Math.floor((spentMinor / budgetMinor) * 100)}% of budget used`,
        message: `You have ${whole(leftMinor)} left for ${days} (about ${perDay} a day).`,
      },
    };
  }
  return { level: "normal", banner: null };
}
