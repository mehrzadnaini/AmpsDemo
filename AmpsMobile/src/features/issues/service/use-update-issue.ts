import { type QueryKey, useMutation, useQueryClient } from "@tanstack/react-query";

import { getIssuesApi } from "./configure-issues";
import { issueKeys } from "./issue-keys";
import { type IssueListData, matchesFilters, replaceIssue } from "./issue-list-cache";
import type { IssueDetails, IssueFilters, IssueUpdate } from "./types";

function filtersOf(key: QueryKey): IssueFilters {
  return (key[2] ?? {}) as IssueFilters;
}

/** Saves an edit, then shows the saved issue in its details and in every loaded list, without refetching them. */
export function useUpdateIssue(id: string) {
  const api = getIssuesApi();
  const queryClient = useQueryClient();

  return useMutation<IssueDetails, Error, IssueUpdate>({
    mutationFn: (update) => api.update(id, update),
    onSuccess: async (details) => {
      queryClient.setQueryData(issueKeys.detail(id), details);
      const lists = queryClient.getQueriesData<IssueListData>({ queryKey: issueKeys.lists() });
      for (const [key, data] of lists) {
        if (data === undefined || key.length !== issueKeys.list({}).length) continue;
        const matches = matchesFilters(details.issue, filtersOf(key));
        if (matches === null) await queryClient.invalidateQueries({ queryKey: key, exact: true });
        else queryClient.setQueryData<IssueListData>(key, replaceIssue(data, details.issue, matches));
      }
    },
  });
}
