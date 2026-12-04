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
 * Digits shown on screen. Product decision: amounts show at most 2 decimals, as
 * in the Figma design, even for 3-digit currencies such as LYD. Storage and the
 * API keep the full ISO minor unit.
 */
export function displayDigits(currency: string): number {
  return Math.min(minorUnitDigits(currency), 2);
}

/**
 * Parses what the user typed in an amount field into minor units.
 * Accepts "18", "18.5", "18,50" (either separator, at most one), ignores spaces.
 * Returns null for empty, negative, malformed or over-precise input.
 * `maxFractionDigits` defaults to the ISO digits; amount fields pass `displayDigits`.
 */
export function parseAmountInput(
  text: string,
  currency: string,
  maxFractionDigits: number = minorUnitDigits(currency),
): number | null {
  const digits = minorUnitDigits(currency);
  const cleaned = text.replace(/\s/g, "");
  const match = /^(\d+)(?:[.,](\d*))?$/.exec(cleaned);
  if (!match) return null;

  const [, whole, fraction = ""] = match;
  if (whole.length > MAX_INTEGER_DIGITS || fraction.length > Math.min(digits, maxFractionDigits)) return null;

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

export const MINUS_SIGN = "−";

/** Groups thousands with commas: 1200 → "1,200". */
function groupThousands(whole: number): string {
  return String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Minor units rounded (half up) to the display digits, as [whole, fraction] strings. */
function displayParts(amountMinor: number, currency: string): [whole: number, fraction: string] {
  const digits = minorUnitDigits(currency);
  const shown = displayDigits(currency);
  const factor = 10 ** (digits - shown);
  const rounded = Math.floor((Math.abs(amountMinor) + factor / 2) / factor);
  const scale = 10 ** shown;
  return [Math.floor(rounded / scale), shown > 0 ? String(rounded % scale).padStart(shown, "0") : ""];
}

export type FormatAmountOptions = {
  /** "expense" always prefixes a minus sign, as spending is shown in the design. */
  sign?: "none" | "expense" | "auto";
  /** Drop ".00" for whole amounts: "1,200 LYD" instead of "1,200.00 LYD". */
  trimWhole?: boolean;
};

/**
 * Display format from the Figma design: "456.00 LYD", "−18.50 LYD", "1,200 LYD".
 * The code follows the number, with a real minus sign (U+2212) that screen readers announce.
 * Formatted by hand because Hermes lacks parts of Intl on iOS.
 */
export function formatAmount(amountMinor: number, currency: string, options: FormatAmountOptions = {}): string {
  const { sign = "none", trimWhole = false } = options;
  const [whole, fraction] = displayParts(amountMinor, currency);
  const number = fraction && !(trimWhole && /^0+$/.test(fraction)) ? `${groupThousands(whole)}.${fraction}` : groupThousands(whole);
  const negative = sign === "expense" || (sign === "auto" && amountMinor < 0);
  return `${negative && (whole > 0 || /[1-9]/.test(fraction)) ? MINUS_SIGN : ""}${number} ${currency}`;
}

/** Rounded to a whole currency unit, for labels and sentences: "96 LYD", "240 LYD". */
export function formatWholeAmount(amountMinor: number, currency: string): string {
  const unit = 10 ** minorUnitDigits(currency);
  return formatAmount(Math.round(amountMinor / unit) * unit, currency, { trimWhole: true });
}

/** The number part of formatAmount without the currency code: "744", "1,200", "18.50". */
export function formatAmountNumber(amountMinor: number, currency: string): string {
  return formatAmount(Math.abs(amountMinor), currency, { trimWhole: true }).slice(0, -(currency.length + 1));
}

/** Text to prefill an amount field with, e.g. 18500 LYD → "18.50"; whole amounts → "18". */
export function amountToInputText(amountMinor: number, currency: string): string {
  const [whole, fraction] = displayParts(amountMinor, currency);
  return fraction && !/^0+$/.test(fraction) ? `${whole}.${fraction}` : String(whole);
}

/** Budget remaining (may be negative when over budget) and the share already spent (0–∞). */
export function budgetProgress(budgetMinor: number, spentMinor: number) {
  return {
    leftMinor: budgetMinor - spentMinor,
    spentRatio: budgetMinor > 0 ? spentMinor / budgetMinor : spentMinor > 0 ? Infinity : 0,
  };
}
