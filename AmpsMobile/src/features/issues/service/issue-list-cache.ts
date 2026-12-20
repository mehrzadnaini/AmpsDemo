import type { InfiniteData } from "@tanstack/react-query";

import type { Issue, IssueFilters, IssuePage } from "./types";

export type IssueListData = InfiniteData<IssuePage, string | null>;

export function newestIssueId(data: IssueListData | undefined): string | undefined {
  return data?.pages[0]?.issues[0]?.id;
}

/** Puts issues at the top of the first page, skipping any the list already has. Issues are newest first. */
export function prependIssues(data: IssueListData, issues: Issue[]): IssueListData {
  const known = new Set(data.pages.flatMap((page) => page.issues.map((issue) => issue.id)));
  const fresh = issues.filter((issue) => !known.has(issue.id));
  if (fresh.length === 0 || data.pages.length === 0) return data;

  const [first, ...rest] = data.pages;
  return { ...data, pages: [{ ...first, issues: [...fresh, ...first.issues] }, ...rest] };
}

/** Null when the list's search can't be checked here: the server also matches the description, which Issue doesn't carry. */
export function matchesFilters(issue: Issue, filters: IssueFilters): boolean | null {
  if (filters.category && issue.category !== filters.category) return false;
  if (filters.severity && issue.severity !== filters.severity) return false;
  if (filters.source && issue.source !== filters.source) return false;
  if (filters.status && issue.status !== filters.status) return false;
  if (filters.city && issue.station.city !== filters.city) return false;
  if (filters.stationId !== undefined && issue.station.id !== filters.stationId) return false;
  if (filters.deviceId !== undefined && issue.device.id !== filters.deviceId) return false;
  if (filters.search?.trim()) return null;
  return true;
}
