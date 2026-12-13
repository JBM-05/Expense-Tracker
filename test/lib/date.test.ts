import { addMonths, dayGroupOf, daysLeftInMonth, formatDayAndTime, formatRelativeDay, formatTime, greeting, monthKeyOf, monthName, monthRange, weekOfMonth } from "@/lib/date";

const TRIPOLI = "Africa/Tripoli"; // UTC+2, no DST
const NEW_YORK = "America/New_York"; // has DST

describe("monthKeyOf", () => {
  // A late-night purchase on the last day of the month counts in that month in the user's time zone,
  // even though it is a different time in UTC.
  it("counts a purchase at 23:30 on the last day in that month", () => {
    // 2026-11-30 23:30 in Tripoli is 21:30 UTC.
    expect(monthKeyOf("2026-11-30T21:30:00Z", TRIPOLI)).toBe("2026-11");
  });

  // Just after local midnight a purchase belongs to the new month, even while UTC is still in the old one.
  it("moves to the next month after local midnight even if UTC has not", () => {
    // 2026-11-30 22:30 UTC is 2026-12-01 00:30 in Tripoli.
    expect(monthKeyOf("2026-11-30T22:30:00Z", TRIPOLI)).toBe("2026-12");
  });

  // The month can be worked out from a Date object as well as from an ISO string.
  it("accepts Date objects", () => {
    expect(monthKeyOf(new Date("2026-01-01T03:00:00Z"), NEW_YORK)).toBe("2025-12");
  });
});

describe("monthRange", () => {
  // Asking the server for a month uses the UTC start and end of that month in the user's time zone.
  it("returns UTC bounds of the local month", () => {
    expect(monthRange("2026-11", TRIPOLI)).toEqual({
      start: "2026-10-31T22:00:00Z",
      end: "2026-11-30T22:00:00Z",
    });
  });

  // A daylight-saving change inside the month moves the UTC offset, so each bound uses its own offset.
  it("handles a DST change inside the month", () => {
    // New York leaves DST on 2026-11-01, so the offset differs at each bound.
    expect(monthRange("2026-11", NEW_YORK)).toEqual({
      start: "2026-11-01T04:00:00Z",
      end: "2026-12-01T05:00:00Z",
    });
  });
});

describe("addMonths", () => {
  // Going to the next or previous month crosses into the next or previous year correctly.
  it("crosses year boundaries", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
  });
});

describe("daysLeftInMonth", () => {
  // The days-left count on the budget card includes today, so the last day of the month shows 1, not 0.
  it("includes today", () => {
    expect(daysLeftInMonth("2026-11-22T10:00:00Z", TRIPOLI)).toBe(9);
    expect(daysLeftInMonth("2026-11-30T10:00:00Z", TRIPOLI)).toBe(1);
  });

  // Days left are counted from the local date, which can already be the next month while UTC is not.
  it("uses the local date, not the UTC date", () => {
    // Still Feb 28 in UTC, already Mar 1 in Tripoli.
    expect(daysLeftInMonth("2026-02-28T23:00:00Z", TRIPOLI)).toBe(31);
  });
});

// Tuesday 2026-11-18 13:20 in Tripoli.
const NOW = "2026-11-18T11:20:00Z";

describe("display formatting", () => {
  // A month key like 2026-11 is shown to the user as its month name.
  it("names the month", () => {
    expect(monthName("2026-11")).toBe("November");
  });

  // Expense times are shown in local time on a 12-hour clock, including just after midnight.
  it("formats the local time on a 12-hour clock", () => {
    expect(formatTime(NOW, TRIPOLI)).toBe("1:20 PM");
    expect(formatTime("2026-11-17T22:05:00Z", TRIPOLI)).toBe("12:05 AM");
  });

  // Expense dates read as Today, Yesterday or a short weekday and date, as the list designs show.
  it("labels days relative to now", () => {
    expect(formatRelativeDay(NOW, NOW, TRIPOLI)).toBe("Today");
    expect(formatRelativeDay("2026-11-17T09:00:00Z", NOW, TRIPOLI)).toBe("Yesterday");
    expect(formatRelativeDay("2026-11-08T12:00:00Z", NOW, TRIPOLI)).toBe("Sun, 8 Nov");
    expect(formatDayAndTime(NOW, NOW, TRIPOLI)).toBe("Today, 1:20 PM");
  });

  // Yesterday and Today follow the local day, not the UTC day.
  it("uses the local day for Yesterday", () => {
    // 22:30 UTC on the 17th is already the 18th in Tripoli.
    expect(formatRelativeDay("2026-11-17T22:30:00Z", NOW, TRIPOLI)).toBe("Today");
  });
});

describe("dayGroupOf", () => {
  // The expense list puts each expense under Today, Yesterday, Earlier this week, or its own date.
  it("groups today, yesterday, this week and older days", () => {
    expect(dayGroupOf(NOW, NOW, TRIPOLI).label).toBe("Today");
    expect(dayGroupOf("2026-11-17T09:00:00Z", NOW, TRIPOLI).label).toBe("Yesterday");
    expect(dayGroupOf("2026-11-14T09:00:00Z", NOW, TRIPOLI)).toEqual({ key: "week", label: "Earlier this week" });
    expect(dayGroupOf("2026-11-07T09:00:00Z", NOW, TRIPOLI)).toEqual({ key: "2026-11-07", label: "Sat, 7 Nov" });
  });
});

describe("weekOfMonth", () => {
  // Reports split the month into 4 weeks, and the last week takes every day from the 22nd to the end.
  it("puts days 22 to the end in week 4", () => {
    expect(weekOfMonth("2026-11-01T10:00:00Z", TRIPOLI)).toBe(1);
    expect(weekOfMonth("2026-11-08T10:00:00Z", TRIPOLI)).toBe(2);
    expect(weekOfMonth("2026-11-30T10:00:00Z", TRIPOLI)).toBe(4);
  });
});

describe("greeting", () => {
  // The home screen greeting changes with the user's local hour.
  it("follows the local hour", () => {
    expect(greeting("2026-11-18T07:00:00Z", TRIPOLI)).toBe("Good morning");
    expect(greeting(NOW, TRIPOLI)).toBe("Good afternoon");
    expect(greeting("2026-11-18T17:00:00Z", TRIPOLI)).toBe("Good evening");
  });
});
