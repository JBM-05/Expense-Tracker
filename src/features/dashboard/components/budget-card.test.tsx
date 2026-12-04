import { render, screen } from "@testing-library/react-native";

import { BudgetCard } from "./budget-card";

describe("BudgetCard", () => {
  it("leads with money left and says the progress in text (B1)", async () => {
    await render(<BudgetCard month="2026-11" budgetMinor={1_200_000} spentMinor={744_000} currency="LYD" daysLeft={9} />);
    expect(screen.getByText("Left to spend in November")).toBeOnTheScreen();
    expect(screen.getByText("456.00 LYD")).toBeOnTheScreen();
    expect(screen.getByText("744 of 1,200 LYD spent · 62% · 9 days left")).toBeOnTheScreen();
    expect(screen.getByRole("progressbar")).toHaveAccessibilityValue({ now: 62 });
  });

  it("says over budget in words, not only in red (F2)", async () => {
    await render(<BudgetCard month="2026-11" budgetMinor={1_200_000} spentMinor={1_235_000} currency="LYD" daysLeft={4} />);
    expect(screen.getByText("Over budget in November")).toBeOnTheScreen();
    expect(screen.getByText("35.00 LYD over")).toBeOnTheScreen();
    expect(screen.getByText("1,235 of 1,200 LYD spent · 103% · 4 days left")).toBeOnTheScreen();
  });
});
