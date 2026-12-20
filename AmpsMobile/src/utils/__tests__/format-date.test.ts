import { formatDateTime } from "../format-date";

describe("formatDateTime", () => {
  it("formats a UTC timestamp as a short date and time in the given time zone", () => {
    expect(formatDateTime("2026-12-20T08:30:00Z", "UTC")).toBe("20 Dec 2026, 08:30");
    expect(formatDateTime("2026-12-20T08:30:00Z", "Europe/Stockholm")).toBe("20 Dec 2026, 09:30");
  });
});
