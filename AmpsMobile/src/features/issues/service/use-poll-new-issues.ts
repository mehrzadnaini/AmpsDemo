import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getIssuesApi } from "./configure-issues";
import { issueKeys } from "./issue-keys";
import { newestIssueId, prependIssues, type IssueListData } from "./issue-list-cache";
import type { IssueFilters } from "./types";

export const POLL_INTERVAL_MS = 15_000;
const POLL_LIMIT = 100;

/**
 * While the list is mounted, asks for issues created after its newest one and adds them at the top.
 * Only new issues: edits and deletes by others show on refresh (delta sync is a README "Next steps" item).
 */
export function usePollNewIssues(filters: IssueFilters, isListLoaded: boolean): void {
  const api = getIssuesApi();
  const queryClient = useQueryClient();
  const listKey = issueKeys.list(filters);

  useQuery({
    queryKey: issueKeys.newerThanList(filters),
    enabled: isListLoaded,
    refetchInterval: POLL_INTERVAL_MS,
    // The first poll waits one interval; the list itself was just fetched.
    initialData: 0,
    staleTime: POLL_INTERVAL_MS,
    queryFn: async () => {
      const cursor = newestIssueId(queryClient.getQueryData<IssueListData>(listKey));
      // An empty list has no cursor to poll from; refetching it is just as cheap.
      if (cursor === undefined) {
        await queryClient.invalidateQueries({ queryKey: listKey, exact: true });
        return 0;
      }

      const page = await api.list({ filters, cursor, direction: "newer", limit: POLL_LIMIT });
      // Too many to merge in one go (e.g. back from a long break): reload the list from the top instead.
      if (page.hasMore) {
        await queryClient.invalidateQueries({ queryKey: listKey, exact: true });
      } else if (page.issues.length > 0) {
        queryClient.setQueryData<IssueListData>(listKey, (data) => data && prependIssues(data, page.issues));
      }
      return page.issues.length;
    },
  });
}
