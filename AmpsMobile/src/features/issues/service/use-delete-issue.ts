import { useMutation, useQueryClient } from "@tanstack/react-query";

import { getIssuesApi } from "./configure-issues";
import { issueKeys } from "./issue-keys";
import { type IssueListData, removeIssue } from "./issue-list-cache";
import type { IssueDeletion } from "./types";

/** Deletes the issue and takes it out of every loaded list, without refetching them. */
export function useDeleteIssue(id: string) {
  const api = getIssuesApi();
  const queryClient = useQueryClient();

  return useMutation<void, Error, IssueDeletion>({
    mutationFn: (deletion) => api.delete(id, deletion),
    onSuccess: () => {
      for (const [key, data] of queryClient.getQueriesData<IssueListData>({ queryKey: issueKeys.lists() })) {
        if (data === undefined || key.length !== issueKeys.list({}).length) continue;
        queryClient.setQueryData<IssueListData>(key, removeIssue(data, id));
      }
    },
  });
}
