import type { Expense } from "@/contracts/expense";

import { describeExpense } from "@/features/expenses/model/expense-display";

const base: Expense = {
  id: "e1",
  clientId: "00000000-0000-4000-8000-000000000001",
  amountMinor: 18_500,
  category: "food",
  note: "Lunch at campus café",
  occurredAt: "2026-11-15T11:20:00Z",
  updatedAt: "2026-11-15T11:20:00Z",
};
const tz = "Africa/Tripoli"; // UTC+2
const now = "2026-11-15T15:00:00Z";

describe("describeExpense", () => {
  // An expense from today shows its note, category with the time, and the amount as a negative value.
  it("shows the time only for today", () => {
    expect(describeExpense(base, now, tz, "LYD")).toEqual({
      icon: "utensils",
      title: "Lunch at campus café",
      subtitle: "Food · Today, 1:20 PM",
      amount: "−18.50 LYD",
    });
  });

  // Older expenses show Yesterday or the date instead of the time, and an expense with no note
  // uses its category as the title.
  it("uses Yesterday or the date for older expenses, and the category when there is no note", () => {
    expect(describeExpense({ ...base, note: undefined, category: "books", occurredAt: "2026-11-14T09:00:00Z" }, now, tz, "LYD")).toMatchObject({
      title: "Books",
      subtitle: "Books · Yesterday",
    });
    expect(describeExpense({ ...base, category: "fun", occurredAt: "2026-11-08T18:00:00Z" }, now, tz, "LYD").subtitle).toBe("Fun · Sun, 8 Nov");
  });
});
