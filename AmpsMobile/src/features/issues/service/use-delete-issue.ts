import { useMutation, useQueryClient } from "@tanstack/react-query";

import { getIssuesApi } from "./configure-issues";
import { issueKeys } from "./issue-keys";
import { type IssueListData, removeIssue } from "./issue-list-cache";

/** Deletes the issue and takes it out of every loaded list, without refetching them. */
export function useDeleteIssue(id: string) {
  const api = getIssuesApi();
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: () => api.delete(id),
    onSuccess: () => {
      for (const [key, data] of queryClient.getQueriesData<IssueListData>({ queryKey: issueKeys.lists() })) {
        if (data === undefined || key.length !== issueKeys.list({}).length) continue;
        queryClient.setQueryData<IssueListData>(key, removeIssue(data, id));
      }
    },
  });
}
