import { amountToInputText, budgetProgress, displayDigits, formatAmount, formatMoney, MINUS_SIGN, minorUnitDigits, parseAmountInput } from "./money";

describe("minorUnitDigits", () => {
  it("follows the ISO 4217 exponent", () => {
    expect(minorUnitDigits("USD")).toBe(2);
    expect(minorUnitDigits("jpy")).toBe(0);
    expect(minorUnitDigits("LYD")).toBe(3);
  });
});

describe("parseAmountInput", () => {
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

  it.each(["", "abc", "-5", "1.2.3", "1,2.3", ".5", "18.505"])("rejects %p for USD", (text) => {
    expect(parseAmountInput(text, "USD")).toBeNull();
  });

  it("rejects decimals for zero-decimal currencies", () => {
    expect(parseAmountInput("5.1", "JPY")).toBeNull();
  });

  it("rejects absurdly long amounts", () => {
    expect(parseAmountInput("1234567890123", "USD")).toBeNull();
  });
});

describe("formatMoney", () => {
  it("formats minor units with the currency's digits", () => {
    expect(formatMoney(1850, "USD", "en-US")).toBe("$18.50");
    expect(formatMoney(18500, "LYD", "en-US")).toMatch(/LYD\s?18\.500/);
    expect(formatMoney(500, "JPY", "en-US")).toBe("¥500");
  });
});

describe("budgetProgress", () => {
  it("reports what is left and the spent share", () => {
    expect(budgetProgress(120000, 74400)).toEqual({ leftMinor: 45600, spentRatio: 0.62 });
  });

  it("goes negative when over budget", () => {
    expect(budgetProgress(120000, 123500).leftMinor).toBe(-3500);
  });

  it("handles a zero budget", () => {
    expect(budgetProgress(0, 0).spentRatio).toBe(0);
    expect(budgetProgress(0, 100).spentRatio).toBe(Infinity);
  });
});

describe("displayDigits", () => {
  it("shows at most 2 decimals", () => {
    expect(displayDigits("LYD")).toBe(2);
    expect(displayDigits("USD")).toBe(2);
    expect(displayDigits("JPY")).toBe(0);
  });
});

describe("parseAmountInput with a fraction limit", () => {
  it("rejects a third decimal when the field allows two", () => {
    expect(parseAmountInput("18.50", "LYD", 2)).toBe(18500);
    expect(parseAmountInput("18.505", "LYD", 2)).toBeNull();
  });
});

describe("formatAmount", () => {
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
  it("round-trips with parseAmountInput", () => {
    expect(amountToInputText(18500, "LYD")).toBe("18.50");
    expect(amountToInputText(95000, "LYD")).toBe("95");
    expect(parseAmountInput(amountToInputText(42500, "LYD"), "LYD", 2)).toBe(42500);
  });
});
