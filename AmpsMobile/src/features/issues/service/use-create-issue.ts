import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";

import { getIssuesApi } from "./configure-issues";
import { issueKeys } from "./issue-keys";
import { matchesFilters, prependIssues, type IssueListData } from "./issue-list-cache";
import type { Issue, IssueFilters, NewIssue } from "./types";

function filtersOf(key: QueryKey): IssueFilters {
  return (key[2] ?? {}) as IssueFilters;
}

/** Creates an issue and adds it to the top of every cached list it belongs in, without refetching them. */
export function useCreateIssue() {
  const api = getIssuesApi();
  const queryClient = useQueryClient();

  return useMutation<Issue, Error, NewIssue>({
    mutationFn: (issue) => api.create(issue),
    onSuccess: async (issue) => {
      const lists = queryClient.getQueriesData<IssueListData>({ queryKey: issueKeys.lists() });
      for (const [key, data] of lists) {
        if (data === undefined || key.length !== issueKeys.list({}).length) continue;
        const matches = matchesFilters(issue, filtersOf(key));
        if (matches === true) queryClient.setQueryData<IssueListData>(key, prependIssues(data, [issue]));
        if (matches === null) await queryClient.invalidateQueries({ queryKey: key, exact: true });
      }
    },
  });
}
