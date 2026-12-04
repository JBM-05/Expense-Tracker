import { addMonths, dayGroupOf, daysLeftInMonth, formatDayAndTime, formatRelativeDay, formatTime, greeting, monthKeyOf, monthName, monthRange, weekOfMonth } from "./date";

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

// Tuesday 2026-11-18 13:20 in Tripoli.
const NOW = "2026-11-18T11:20:00Z";

describe("display formatting", () => {
  it("names the month", () => {
    expect(monthName("2026-11")).toBe("November");
  });

  it("formats the local time on a 12-hour clock", () => {
    expect(formatTime(NOW, TRIPOLI)).toBe("1:20 PM");
    expect(formatTime("2026-11-17T22:05:00Z", TRIPOLI)).toBe("12:05 AM");
  });

  it("labels days relative to now", () => {
    expect(formatRelativeDay(NOW, NOW, TRIPOLI)).toBe("Today");
    expect(formatRelativeDay("2026-11-17T09:00:00Z", NOW, TRIPOLI)).toBe("Yesterday");
    expect(formatRelativeDay("2026-11-08T12:00:00Z", NOW, TRIPOLI)).toBe("Sun, 8 Nov");
    expect(formatDayAndTime(NOW, NOW, TRIPOLI)).toBe("Today, 1:20 PM");
  });

  it("uses the local day for Yesterday", () => {
    // 22:30 UTC on the 17th is already the 18th in Tripoli.
    expect(formatRelativeDay("2026-11-17T22:30:00Z", NOW, TRIPOLI)).toBe("Today");
  });
});

describe("dayGroupOf", () => {
  it("groups today, yesterday, this week and older days", () => {
    expect(dayGroupOf(NOW, NOW, TRIPOLI).label).toBe("Today");
    expect(dayGroupOf("2026-11-17T09:00:00Z", NOW, TRIPOLI).label).toBe("Yesterday");
    expect(dayGroupOf("2026-11-14T09:00:00Z", NOW, TRIPOLI)).toEqual({ key: "week", label: "Earlier this week" });
    expect(dayGroupOf("2026-11-07T09:00:00Z", NOW, TRIPOLI)).toEqual({ key: "2026-11-07", label: "Sat, 7 Nov" });
  });
});

describe("weekOfMonth", () => {
  it("puts days 22 to the end in week 4", () => {
    expect(weekOfMonth("2026-11-01T10:00:00Z", TRIPOLI)).toBe(1);
    expect(weekOfMonth("2026-11-08T10:00:00Z", TRIPOLI)).toBe(2);
    expect(weekOfMonth("2026-11-30T10:00:00Z", TRIPOLI)).toBe(4);
  });
});

describe("greeting", () => {
  it("follows the local hour", () => {
    expect(greeting("2026-11-18T07:00:00Z", TRIPOLI)).toBe("Good morning");
    expect(greeting(NOW, TRIPOLI)).toBe("Good afternoon");
    expect(greeting("2026-11-18T17:00:00Z", TRIPOLI)).toBe("Good evening");
  });
});
