import { matchesFilters, newestIssueId, prependIssues, type IssueListData } from "../issue-list-cache";
import { makeIssue, makePage } from "./test-helpers";

function listOf(...pages: ReturnType<typeof makePage>[]): IssueListData {
  return { pages, pageParams: pages.map((_, index) => (index === 0 ? null : `cursor-${index}`)) };
}

describe("prependIssues", () => {
  it("adds new issues at the top of the first page and keeps the other pages", () => {
    const [older, old] = [makeIssue(), makeIssue()];
    const data = listOf(makePage([old]), makePage([older]));
    const fresh = makeIssue();

    const result = prependIssues(data, [fresh]);

    expect(result.pages[0].issues.map((issue) => issue.id)).toEqual([fresh.id, old.id]);
    expect(result.pages[1]).toBe(data.pages[1]);
    expect(result.pageParams).toBe(data.pageParams);
  });

  it("skips issues the list already has, on any page", () => {
    const [onSecondPage, onFirstPage] = [makeIssue(), makeIssue()];
    const data = listOf(makePage([onFirstPage]), makePage([onSecondPage]));

    expect(prependIssues(data, [onFirstPage, onSecondPage])).toBe(data);
  });
});

describe("newestIssueId", () => {
  it("is the first issue of the first page", () => {
    const [older, newest] = [makeIssue(), makeIssue()];
    expect(newestIssueId(listOf(makePage([newest, older])))).toBe(newest.id);
  });

  it("is undefined for an empty or missing list", () => {
    expect(newestIssueId(listOf(makePage([])))).toBeUndefined();
    expect(newestIssueId(undefined)).toBeUndefined();
  });
});

describe("matchesFilters", () => {
  const issue = makeIssue({ status: "Open", category: "Cable", severity: "Low", source: "Inspection" });

  it("matches no filters and every matching filter", () => {
    expect(matchesFilters(issue, {})).toBe(true);
    expect(
      matchesFilters(issue, { status: "Open", category: "Cable", severity: "Low", source: "Inspection", city: "Stockholm", stationId: 1, deviceId: 7 }),
    ).toBe(true);
  });

  it.each([
    [{ status: "Resolved" as const }],
    [{ category: "Firmware" as const }],
    [{ severity: "Critical" as const }],
    [{ source: "AutoDetected" as const }],
    [{ city: "Oslo" as const }],
    [{ stationId: 2 }],
    [{ deviceId: 8 }],
  ])("rejects a different %o", (filters) => {
    expect(matchesFilters(issue, filters)).toBe(false);
  });

  it("can't decide a search, but still rejects on the other filters", () => {
    expect(matchesFilters(issue, { search: "cable" })).toBeNull();
    expect(matchesFilters(issue, { search: "cable", status: "Resolved" })).toBe(false);
  });
});
