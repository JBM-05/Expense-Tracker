import { budgetPerDayMinor, budgetStatus } from "@/features/dashboard/model/budget";

describe("budgetStatus", () => {
  // Below 80% of the budget, or with no budget set, there is no warning banner.
  it("is normal below 80% and without a budget", () => {
    expect(budgetStatus(1_200_000, 744_000, 9, "LYD")).toEqual({ level: "normal", banner: null });
    expect(budgetStatus(0, 50_000, 9, "LYD")).toEqual({ level: "normal", banner: null });
  });

  // From 80% of the budget (Figma F1) a warning says how much is left and about how much that is per day.
  it("warns from 80% with what is left per day (F1)", () => {
    expect(budgetStatus(1_200_000, 960_000, 9, "LYD")).toEqual({
      level: "warning",
      banner: { tone: "warning", title: "80% of budget used", message: "You have 240 LYD left for the next 9 days (about 26 LYD a day)." },
    });
    expect(budgetStatus(1_200_000, 1_200_000, 1, "LYD").banner?.message).toBe("You have 0 LYD left for today (about 0 LYD a day).");
  });

  // Over budget (Figma F2) a danger banner says by how much and suggests what to do.
  it("says how far over budget (F2)", () => {
    expect(budgetStatus(1_200_000, 1_235_000, 4, "LYD")).toEqual({
      level: "over",
      banner: { tone: "danger", title: "You’re 35 LYD over budget", message: "Try to keep the last 4 days to essentials, or raise your budget in Profile." },
    });
  });
});

describe("budgetPerDayMinor", () => {
  // The daily budget is rounded to whole dinars so it reads simply.
  it("rounds to whole dinars", () => {
    expect(budgetPerDayMinor(1_200_000, "2026-11", "LYD")).toBe(40_000);
  });
});
