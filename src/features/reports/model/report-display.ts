import type { Category } from "@/contracts/categories";
import type { CategoryTotal, WeekTotal } from "@/contracts/report";
import { formatAmount, minorUnitDigits } from "@/lib/money";

export type CategoryShare = CategoryTotal & { percent: number };

/**
 * Whole percentages per category that add up to exactly 100 (largest-remainder
 * rounding), so the legend never reads 99% or 101% in total.
 */
export function categoryShares(byCategory: CategoryTotal[]): CategoryShare[] {
  const total = byCategory.reduce((sum, item) => sum + item.totalMinor, 0);
  if (total === 0) return byCategory.map((item) => ({ ...item, percent: 0 }));
  const exact = byCategory.map((item) => (item.totalMinor / total) * 100);
  const percents = exact.map(Math.floor);
  let missing = 100 - percents.reduce((sum, value) => sum + value, 0);
  const byRemainder = exact.map((value, index) => ({ index, remainder: value - Math.floor(value) })).sort((a, b) => b.remainder - a.remainder);
  for (const { index } of byRemainder) {
    if (missing <= 0) break;
    percents[index] += 1;
    missing -= 1;
  }
  return byCategory.map((item, index) => ({ ...item, percent: percents[index] }));
}

/** "Food is your biggest category this month (42%)." */
export function biggestCategorySentence(shares: CategoryShare[], label: (category: Category) => string, period: string): string | null {
  const biggest = shares.reduce<CategoryShare | null>((best, item) => (best === null || item.totalMinor > best.totalMinor ? item : best), null);
  if (!biggest) return null;
  return `${label(biggest.category)} is your biggest category ${period} (${biggest.percent}%).`;
}

/** Rounded to a whole currency unit for chart labels: "96 LYD". */
export function formatWholeAmount(amountMinor: number, currency: string): string {
  const unit = 10 ** minorUnitDigits(currency);
  return formatAmount(Math.round(amountMinor / unit) * unit, currency, { trimWhole: true });
}

export type WeekBar = { week: number; label: string; amount: string; ratio: number };

/** Bar heights relative to the biggest week (0–1); an empty month gives flat bars. */
export function weekBars(weeks: WeekTotal[], currency: string): WeekBar[] {
  const max = Math.max(0, ...weeks.map((week) => week.totalMinor));
  return weeks.map((week) => ({
    week: week.week,
    label: `Week ${week.week}`,
    amount: formatWholeAmount(week.totalMinor, currency),
    ratio: max > 0 ? week.totalMinor / max : 0,
  }));
}
