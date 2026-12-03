import { budgetProgress, formatMoney, minorUnitDigits, parseAmountInput } from "./money";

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
