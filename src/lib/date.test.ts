import { addMonths, daysLeftInMonth, monthKeyOf, monthRange } from "./date";

const TRIPOLI = "Africa/Tripoli"; // UTC+2, no DST
const NEW_YORK = "America/New_York"; // has DST

describe("monthKeyOf", () => {
  it("counts a purchase at 23:30 on the last day in that month", () => {
    // 2026-11-30 23:30 in Tripoli is 21:30 UTC.
    expect(monthKeyOf("2026-11-30T21:30:00Z", TRIPOLI)).toBe("2026-11");
  });

  it("moves to the next month after local midnight even if UTC has not", () => {
    // 2026-11-30 22:30 UTC is 2026-12-01 00:30 in Tripoli.
    expect(monthKeyOf("2026-11-30T22:30:00Z", TRIPOLI)).toBe("2026-12");
  });

  it("accepts Date objects", () => {
    expect(monthKeyOf(new Date("2026-01-01T03:00:00Z"), NEW_YORK)).toBe("2025-12");
  });
});

describe("monthRange", () => {
  it("returns UTC bounds of the local month", () => {
    expect(monthRange("2026-11", TRIPOLI)).toEqual({
      start: "2026-10-31T22:00:00Z",
      end: "2026-11-30T22:00:00Z",
    });
  });

  it("handles a DST change inside the month", () => {
    // New York leaves DST on 2026-11-01, so the offset differs at each bound.
    expect(monthRange("2026-11", NEW_YORK)).toEqual({
      start: "2026-11-01T04:00:00Z",
      end: "2026-12-01T05:00:00Z",
    });
  });
});

describe("addMonths", () => {
  it("crosses year boundaries", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
  });
});

describe("daysLeftInMonth", () => {
  it("includes today", () => {
    expect(daysLeftInMonth("2026-11-22T10:00:00Z", TRIPOLI)).toBe(9);
    expect(daysLeftInMonth("2026-11-30T10:00:00Z", TRIPOLI)).toBe(1);
  });

  it("uses the local date, not the UTC date", () => {
    // Still Feb 28 in UTC, already Mar 1 in Tripoli.
    expect(daysLeftInMonth("2026-02-28T23:00:00Z", TRIPOLI)).toBe(31);
  });
});
