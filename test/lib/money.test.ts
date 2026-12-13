import { amountToInputText, budgetProgress, displayDigits, formatAmount, formatMoney, MINUS_SIGN, minorUnitDigits, parseAmountInput } from "@/lib/money";

describe("minorUnitDigits", () => {
  // Each currency keeps a different number of minor units (cents for USD, none for JPY, three for LYD),
  // so amounts are stored and converted with the right ISO 4217 exponent.
  it("follows the ISO 4217 exponent", () => {
    expect(minorUnitDigits("USD")).toBe(2);
    expect(minorUnitDigits("jpy")).toBe(0);
    expect(minorUnitDigits("LYD")).toBe(3);
  });
});

describe("parseAmountInput", () => {
  // What the user types in the amount field becomes the right whole number of minor units, whether they
  // use a dot or a comma, add spaces or a trailing dot, or the currency has 0, 2 or 3 decimals.
  it.each([
    ["18", "USD", 1800],
    ["18.5", "USD", 1850],
    ["18,50", "USD", 1850],
    [" 1 200 ", "USD", 120000],
    ["18.", "USD", 1800],
    ["0.05", "USD", 5],
    ["18.5", "LYD", 18500],
    ["18.505", "LYD", 18505],
    ["500", "JPY", 500],
  ])("parses %p in %s as %p", (text, currency, expected) => {
    expect(parseAmountInput(text, currency)).toBe(expected);
  });

  // Input that cannot be a USD amount (empty, letters, negative, extra separators, too many decimals)
  // is rejected instead of being saved as a wrong number.
  it.each(["", "abc", "-5", "1.2.3", "1,2.3", ".5", "18.505"])("rejects %p for USD", (text) => {
    expect(parseAmountInput(text, "USD")).toBeNull();
  });

  // A currency with no decimals, like JPY, does not accept a fractional amount.
  it("rejects decimals for zero-decimal currencies", () => {
    expect(parseAmountInput("5.1", "JPY")).toBeNull();
  });

  // A number too long to be a real expense is rejected, so it cannot overflow storage or the layout.
  it("rejects absurdly long amounts", () => {
    expect(parseAmountInput("1234567890123", "USD")).toBeNull();
  });
});

describe("formatMoney", () => {
  // Stored minor units are shown in the user's locale with as many decimals as the currency uses.
  it("formats minor units with the currency's digits", () => {
    expect(formatMoney(1850, "USD", "en-US")).toBe("$18.50");
    expect(formatMoney(18500, "LYD", "en-US")).toMatch(/LYD\s?18\.500/);
    expect(formatMoney(500, "JPY", "en-US")).toBe("¥500");
  });
});

describe("budgetProgress", () => {
  // The budget card gets the amount left and the share of the budget spent from these two numbers.
  it("reports what is left and the spent share", () => {
    expect(budgetProgress(120000, 74400)).toEqual({ leftMinor: 45600, spentRatio: 0.62 });
  });

  // Spending past the budget gives a negative amount left, so the screen can show how much is over.
  it("goes negative when over budget", () => {
    expect(budgetProgress(120000, 123500).leftMinor).toBe(-3500);
  });

  // A zero budget does not divide by zero: nothing spent is 0%, and any spending is shown as over.
  it("handles a zero budget", () => {
    expect(budgetProgress(0, 0).spentRatio).toBe(0);
    expect(budgetProgress(0, 100).spentRatio).toBe(Infinity);
  });
});

describe("displayDigits", () => {
  // Amounts on screen never show more than 2 decimals, even for LYD, which stores 3.
  it("shows at most 2 decimals", () => {
    expect(displayDigits("LYD")).toBe(2);
    expect(displayDigits("USD")).toBe(2);
    expect(displayDigits("JPY")).toBe(0);
  });
});

describe("parseAmountInput with a fraction limit", () => {
  // The amount field can allow fewer decimals than the currency stores: LYD fields accept 2, not 3.
  it("rejects a third decimal when the field allows two", () => {
    expect(parseAmountInput("18.50", "LYD", 2)).toBe(18500);
    expect(parseAmountInput("18.505", "LYD", 2)).toBeNull();
  });
});

describe("formatAmount", () => {
  // Amounts are shown with the currency code, rounded to 2 decimals, with a real minus sign for
  // expenses and negative values, and without .00 where the screen asks for whole numbers.
  it.each([
    [456000, {}, "456.00 LYD"],
    [18500, { sign: "expense" as const }, `${MINUS_SIGN}18.50 LYD`],
    [1200000, { trimWhole: true }, "1,200 LYD"],
    [310000, { trimWhole: true }, "310 LYD"],
    [18505, {}, "18.51 LYD"],
    [18504, {}, "18.50 LYD"],
    [-35000, { sign: "auto" as const }, `${MINUS_SIGN}35.00 LYD`],
    [35000, { sign: "auto" as const }, "35.00 LYD"],
    [0, { sign: "expense" as const }, "0.00 LYD"],
    [1850, {}, "18.50 USD"],
    [500, {}, "500 JPY"],
  ])("formats %p with %p as %p", (minor, options, expected) => {
    expect(formatAmount(minor, minor === 1850 ? "USD" : minor === 500 ? "JPY" : "LYD", options)).toBe(expected);
  });
});

describe("amountToInputText", () => {
  // Opening a saved expense to edit puts its amount back in the field in a form that parses to the same value.
  it("round-trips with parseAmountInput", () => {
    expect(amountToInputText(18500, "LYD")).toBe("18.50");
    expect(amountToInputText(95000, "LYD")).toBe("95");
    expect(parseAmountInput(amountToInputText(42500, "LYD"), "LYD", 2)).toBe(42500);
  });
});
