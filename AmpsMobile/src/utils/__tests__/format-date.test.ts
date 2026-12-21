import { formatDateTime, formatShortDate } from "../format-date";

describe("formatDateTime", () => {
  it("formats a UTC timestamp as a short date and time in the given time zone", () => {
    expect(formatDateTime("2026-12-20T08:30:00Z", "UTC")).toBe("20 Dec 2026, 08:30");
    expect(formatDateTime("2026-12-20T08:30:00Z", "Europe/Stockholm")).toBe("20 Dec 2026, 09:30");
  });
});

describe("formatShortDate", () => {
  it("formats a UTC timestamp as a compact date in the given time zone", () => {
    expect(formatShortDate("2026-12-20T08:30:00Z", "UTC")).toBe("20 Dec 26");
    expect(formatShortDate("2026-12-31T23:30:00Z", "Europe/Stockholm")).toBe("1 Jan 27");
  });
});
