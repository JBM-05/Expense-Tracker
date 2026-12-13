import type { Expense } from "@/contracts/expense";

import { buildExpenseList, rangeLabel, rangeOf } from "@/features/expenses/model/expense-list";

const tz = "Africa/Tripoli"; // UTC+2
const now = "2026-11-15T15:00:00Z"; // Sunday 15 Nov, 5 PM local

function expense(id: string, occurredAt: string, amountMinor: number, overrides: Partial<Expense> = {}): Expense {
  return {
    id,
    clientId: `00000000-0000-4000-8000-00000000000${id.length}`,
    amountMinor,
    category: "food",
    occurredAt,
    updatedAt: occurredAt,
    ...overrides,
  };
}

const newestFirst = [
  expense("a", "2026-11-15T11:20:00Z", 18_500, { note: "Lunch at campus café" }),
  expense("b", "2026-11-15T06:00:00Z", 10_000, { category: "transport", note: "Bus pass top-up" }),
  expense("c", "2026-11-14T09:00:00Z", 95_000, { category: "books" }),
  expense("d", "2026-11-12T18:00:00Z", 30_000, { category: "fun" }),
  expense("e", "2026-11-02T08:00:00Z", 7_000),
];

describe("buildExpenseList", () => {
  // The list is grouped by day with a total per day (none for Earlier this week), each header stays
  // at the top while scrolling, and the header reads its total to screen readers.
  it("groups by day with totals, and makes each header sticky", () => {
    const { items, stickyHeaderIndices } = buildExpenseList(newestFirst, { sort: "newest", now, timeZone: tz, currency: "LYD" });
    const headers = items.filter((item) => item.type === "header");
    expect(headers.map((header) => [header.label, header.total])).toEqual([
      ["Today", "−28.50 LYD"],
      ["Yesterday", "−95.00 LYD"],
      ["Earlier this week", null],
      ["Mon, 2 Nov", "−7.00 LYD"],
    ]);
    expect(stickyHeaderIndices).toEqual([0, 3, 5, 7]);
    expect(headers[0]).toMatchObject({ accessibilityLabel: "Today, 28.50 LYD spent" });
  });

  // Rows under a day header show only the time; rows under Earlier this week show the date. The first
  // and last row of each group are marked so their corners can be rounded.
  it("shows only the time under a day header and the date in Earlier this week", () => {
    const { items } = buildExpenseList(newestFirst, { sort: "newest", now, timeZone: tz, currency: "LYD" });
    const rows = items.filter((item) => item.type === "row");
    expect(rows[0]).toMatchObject({ first: true, last: false, row: { title: "Lunch at campus café", subtitle: "Food · 1:20 PM", amount: "−18.50 LYD" } });
    expect(rows[1]).toMatchObject({ first: false, last: true });
    expect(rows[2].row.title).toBe("Books");
    expect(rows[3].row.subtitle).toBe("Fun · Thu, 12 Nov");
  });

  // Sorted by amount, the list has no day groups, and each row shows its date instead.
  it("drops day groups when sorted by amount", () => {
    const byAmount = [...newestFirst].sort((a, b) => b.amountMinor - a.amountMinor);
    const { items, stickyHeaderIndices } = buildExpenseList(byAmount, { sort: "amount", now, timeZone: tz, currency: "LYD" });
    expect(stickyHeaderIndices).toEqual([]);
    expect(items.every((item) => item.type === "row")).toBe(true);
    expect(items[0]).toMatchObject({ first: true, row: { subtitle: "Books · Sat, 14 Nov" } });
    expect(items.at(-1)).toMatchObject({ last: true });
  });

  // With no expenses the list is empty, so the screen can show its empty state.
  it("returns nothing for no expenses", () => {
    expect(buildExpenseList([], { sort: "newest", now, timeZone: tz, currency: "LYD" })).toEqual({ items: [], stickyHeaderIndices: [] });
  });
});

describe("date range", () => {
  // The month filter shows This month or Last month for the two most recent months,
  // and the month name with its year for any earlier month.
  it("names the selected month relative to the current one", () => {
    expect(rangeOf(null, "2026-11")).toBe("thisMonth");
    expect(rangeOf("2026-10", "2026-11")).toBe("lastMonth");
    expect(rangeOf("2026-09", "2026-11")).toBe("custom");
    expect(rangeLabel("2026-11", "2026-11")).toBe("This month");
    expect(rangeLabel("2026-10", "2026-11")).toBe("Last month");
    expect(rangeLabel("2026-01", "2026-11")).toBe("January 2026");
  });
});
