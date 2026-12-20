import type { IssueFilters } from "./types";

export const issueKeys = {
  all: ["issues"] as const,
  lists: () => [...issueKeys.all, "list"] as const,
  list: (filters: IssueFilters) => [...issueKeys.lists(), filters] as const,
  newerThanList: (filters: IssueFilters) => [...issueKeys.list(filters), "newer"] as const,
  detail: (id: string) => [...issueKeys.all, "detail", id] as const,
};
