import type { InfiniteData, QueryClient } from "@tanstack/react-query";

import { issueKeys } from "./issue-keys";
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

/** Null when the list's search or scope can't be checked here: the server also matches the description, which Issue doesn't carry. */
export function matchesFilters(issue: Issue, filters: IssueFilters): boolean | null {
  if (filters.category && issue.category !== filters.category) return false;
  if (filters.severity && issue.severity !== filters.severity) return false;
  if (filters.source && issue.source !== filters.source) return false;
  if (filters.status && issue.status !== filters.status) return false;
  if (filters.city && issue.station.city !== filters.city) return false;
  if (filters.stationId !== undefined && issue.station.id !== filters.stationId) return false;
  if (filters.deviceId !== undefined && issue.device.id !== filters.deviceId) return false;
  // Issue doesn't carry its reporter, and the cache doesn't know who's signed in.
  if (filters.scope) return null;
  if (filters.search?.trim()) return null;
  return true;
}

/** The issue as any loaded list has it, to show while its details load. */
export function findCachedIssue(queryClient: QueryClient, id: string): Issue | undefined {
  for (const [, data] of queryClient.getQueriesData<IssueListData>({ queryKey: issueKeys.lists() })) {
    const issue = data?.pages?.flatMap((page) => page.issues).find((candidate) => candidate.id === id);
    if (issue) return issue;
  }
  return undefined;
}

/** Puts the saved issue in place of the old one, or takes it out when it no longer belongs in the list. */
export function replaceIssue(data: IssueListData, issue: Issue, belongs: boolean): IssueListData {
  if (!data.pages.some((page) => page.issues.some((candidate) => candidate.id === issue.id))) return data;
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      issues: belongs
        ? page.issues.map((candidate) => (candidate.id === issue.id ? issue : candidate))
        : page.issues.filter((candidate) => candidate.id !== issue.id),
    })),
  };
}

export function removeIssue(data: IssueListData, id: string): IssueListData {
  if (!data.pages.some((page) => page.issues.some((issue) => issue.id === id))) return data;
  return { ...data, pages: data.pages.map((page) => ({ ...page, issues: page.issues.filter((issue) => issue.id !== id) })) };
}
