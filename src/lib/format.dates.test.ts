import { describe, it, expect, vi, afterEach } from "vitest";
import { daysOnMarket, isNewListing, relativeDays, NEW_LISTING_DAYS } from "./format";

const NOW = new Date("2026-12-30T09:00:00Z");
const ago = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString().slice(0, 10);

afterEach(() => vi.useRealTimers());

describe("listing age", () => {
  it.each([
    [0, "Today"],
    [1, "Yesterday"],
    [2, "2 days ago"],
    [6, "6 days ago"],
    [7, "1 week ago"],
    [13, "1 week ago"],
    [14, "2 weeks ago"],
    [29, "4 weeks ago"],
    [30, "1 month ago"],
    [59, "1 month ago"],
    [60, "2 months ago"],
  ])("%i days old reads %s", (days, label) => {
    expect(relativeDays(ago(days), NOW)).toBe(label);
  });

  it("uses the real clock, not a fixed date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-30T09:00:00Z"));
    expect(daysOnMarket("2026-06-15")).toBe(198);
    vi.setSystemTime(new Date("2026-12-31T09:00:00Z"));
    expect(daysOnMarket("2026-06-15")).toBe(199);
  });

  it("changes day at midnight in Nairobi, not in UTC", () => {
    expect(relativeDays("2026-12-30", new Date("2026-12-30T20:59:00Z"))).toBe("Today");
    expect(relativeDays("2026-12-30", new Date("2026-12-30T21:01:00Z"))).toBe("Yesterday");
  });

  it("never goes negative for a future date", () => {
    expect(daysOnMarket("2027-01-05", NOW)).toBe(0);
  });
});

describe("New label", () => {
  it("expires after the threshold", () => {
    expect(NEW_LISTING_DAYS).toBe(14);
    expect(isNewListing(ago(0), NOW)).toBe(true);
    expect(isNewListing(ago(13), NOW)).toBe(true);
    expect(isNewListing(ago(14), NOW)).toBe(false);
  });
});
