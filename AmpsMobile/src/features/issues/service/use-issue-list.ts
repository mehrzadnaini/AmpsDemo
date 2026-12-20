import { useInfiniteQuery } from "@tanstack/react-query";

import { getIssuesApi } from "./configure-issues";
import { issueKeys } from "./issue-keys";
import type { Issue, IssueFilters } from "./types";
import { usePollNewIssues } from "./use-poll-new-issues";

export type UseIssueListResult = {
  issues: Issue[];
  isLoading: boolean;
  error: Error | null;
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMore(): void;
  isRefreshing: boolean;
  refresh(): void;
};

/** The filtered issue list, newest first, one page at a time; new issues appear at the top while it's on screen. */
export function useIssueList(filters: IssueFilters): UseIssueListResult {
  const api = getIssuesApi();
  const query = useInfiniteQuery({
    queryKey: issueKeys.list(filters),
    queryFn: ({ pageParam }) => api.list({ filters, cursor: pageParam ?? undefined }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.nextCursor : undefined),
  });
  usePollNewIssues(filters, query.isSuccess);

  return {
    issues: query.data?.pages.flatMap((page) => page.issues) ?? [],
    isLoading: query.isPending,
    error: query.error,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
    },
    isRefreshing: query.isRefetching && !query.isFetchingNextPage,
    refresh: () => void query.refetch(),
  };
}
