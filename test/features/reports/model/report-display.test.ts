import { formatWholeAmount } from "@/lib/money";

import { biggestCategorySentence, categoryShares, weekBars } from "@/features/reports/model/report-display";

describe("categoryShares", () => {
  // Category percentages are whole numbers that always add up to 100.
  it("rounds to whole percentages that add up to 100", () => {
    const shares = categoryShares([
      { category: "food", totalMinor: 310_000, count: 14 },
      { category: "books", totalMinor: 150_000, count: 2 },
      { category: "transport", totalMinor: 120_000, count: 9 },
      { category: "fun", totalMinor: 97_000, count: 3 },
      { category: "bills", totalMinor: 67_000, count: 1 },
    ]);
    expect(shares.map((share) => share.percent)).toEqual([42, 20, 16, 13, 9]);
    expect(shares.reduce((sum, share) => sum + share.percent, 0)).toBe(100);
  });

  // Three equal categories still add up to 100%, and a month with no spending gives no shares.
  it("handles thirds and an empty month", () => {
    const thirds = categoryShares([
      { category: "food", totalMinor: 1_000, count: 1 },
      { category: "fun", totalMinor: 1_000, count: 1 },
      { category: "bills", totalMinor: 1_000, count: 1 },
    ]);
    expect(thirds.reduce((sum, share) => sum + share.percent, 0)).toBe(100);
    expect(categoryShares([])).toEqual([]);
  });
});

describe("biggestCategorySentence", () => {
  // The report headline names the biggest category and its share; with no spending there is no headline.
  it("names the largest category", () => {
    const shares = categoryShares([
      { category: "books", totalMinor: 150_000, count: 2 },
      { category: "food", totalMinor: 310_000, count: 14 },
    ]);
    expect(biggestCategorySentence(shares, (category) => (category === "food" ? "Food" : "Books"), "this month")).toBe(
      "Food is your biggest category this month (67%).",
    );
    expect(biggestCategorySentence([], () => "", "this month")).toBeNull();
  });
});

describe("weekBars", () => {
  // Weekly bars are sized against the biggest week, and their labels are whole amounts.
  it("scales bars to the biggest week and labels whole amounts", () => {
    const bars = weekBars(
      [
        { week: 1, start: "2026-11-01", totalMinor: 96_000 },
        { week: 2, start: "2026-11-08", totalMinor: 72_000 },
        { week: 3, start: "2026-11-15", totalMinor: 88_400 },
        { week: 4, start: "2026-11-22", totalMinor: 0 },
      ],
      "LYD",
    );
    expect(bars.map((bar) => [bar.label, bar.amount, bar.ratio])).toEqual([
      ["Week 1", "96 LYD", 1],
      ["Week 2", "72 LYD", 0.75],
      ["Week 3", "88 LYD", 88_400 / 96_000],
      ["Week 4", "0 LYD", 0],
    ]);
    expect(formatWholeAmount(310_000, "LYD")).toBe("310 LYD");
  });
});
