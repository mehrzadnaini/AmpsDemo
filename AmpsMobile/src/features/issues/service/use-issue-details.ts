import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getIssuesApi } from "./configure-issues";
import { issueKeys } from "./issue-keys";
import { findCachedIssue } from "./issue-list-cache";
import type { Issue, IssueDetails } from "./types";

export type UseIssueDetailsResult = {
  /** From the details once loaded; until then from the list the user came from, if it has it. */
  issue: Issue | undefined;
  details: IssueDetails | undefined;
  isLoading: boolean;
  error: Error | null;
  isRefreshing: boolean;
  refresh(): void;
};

export function useIssueDetails(id: string): UseIssueDetailsResult {
  const api = getIssuesApi();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: issueKeys.detail(id), queryFn: () => api.get(id) });

  return {
    issue: query.data?.issue ?? findCachedIssue(queryClient, id),
    details: query.data,
    isLoading: query.isPending,
    error: query.error,
    isRefreshing: query.isRefetching,
    refresh: () => void query.refetch(),
  };
}
