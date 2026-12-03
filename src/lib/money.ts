/**
 * Money helpers. Amounts are integers in the currency's minor unit (ISO 4217),
 * so no floating-point arithmetic ever touches stored values.
 *
 * Input parsing is done by hand because Hermes on iOS lacks parts of Intl
 * (formatToParts, signDisplay), so locale-aware parsing cannot rely on Intl.
 */

const ZERO_DECIMAL = new Set(["BIF", "CLP", "DJF", "GNF", "ISK", "JPY", "KMF", "KRW", "PYG", "RWF", "UGX", "UYI", "VND", "VUV", "XAF", "XOF", "XPF"]);
const THREE_DECIMAL = new Set(["BHD", "IQD", "JOD", "KWD", "LYD", "OMR", "TND"]);

/** Number of minor-unit digits for a currency (ISO 4217 exponent). */
export function minorUnitDigits(currency: string): number {
  const code = currency.toUpperCase();
  if (ZERO_DECIMAL.has(code)) return 0;
  if (THREE_DECIMAL.has(code)) return 3;
  return 2;
}

const MAX_INTEGER_DIGITS = 12;

/**
 * Parses what the user typed in an amount field into minor units.
 * Accepts "18", "18.5", "18,50" (either separator, at most one), ignores spaces.
 * Returns null for empty, negative, malformed or over-precise input.
 */
export function parseAmountInput(text: string, currency: string): number | null {
  const digits = minorUnitDigits(currency);
  const cleaned = text.replace(/\s/g, "");
  const match = /^(\d+)(?:[.,](\d*))?$/.exec(cleaned);
  if (!match) return null;

  const [, whole, fraction = ""] = match;
  if (whole.length > MAX_INTEGER_DIGITS || fraction.length > digits) return null;

  const minor = Number(whole) * 10 ** digits + Number(fraction.padEnd(digits, "0") || "0");
  return Number.isSafeInteger(minor) ? minor : null;
}

/** Formats minor units for display, e.g. 1850 LYD (3 digits) → "LYD 1.850" in en. */
export function formatMoney(amountMinor: number, currency: string, locale?: string): string {
  const digits = minorUnitDigits(currency);
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amountMinor / 10 ** digits);
}

/** Budget remaining (may be negative when over budget) and the share already spent (0–∞). */
export function budgetProgress(budgetMinor: number, spentMinor: number) {
  return {
    leftMinor: budgetMinor - spentMinor,
    spentRatio: budgetMinor > 0 ? spentMinor / budgetMinor : spentMinor > 0 ? Infinity : 0,
  };
}
