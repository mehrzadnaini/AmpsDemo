import { act, renderHook } from "@testing-library/react-native";

import { configureIssues } from "../configure-issues";
import { issueKeys } from "../issue-keys";
import type { IssueListData } from "../issue-list-cache";
import { useDeleteIssue } from "../use-delete-issue";
import { createFakeApi, createTestQueryClient, makeIssue, makePage, wrapperFor } from "./test-helpers";

const listOf = (issues = [makeIssue()]): IssueListData => ({ pages: [makePage(issues)], pageParams: [null] });

describe("useDeleteIssue", () => {
  it("deletes the issue and takes it out of every loaded list", async () => {
    const [kept, deleted] = [makeIssue(), makeIssue()];
    const api = createFakeApi();
    configureIssues({ api });
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(issueKeys.list({}), listOf([kept, deleted]));
    queryClient.setQueryData(issueKeys.list({ status: "Open" }), listOf([deleted]));

    const { result } = await renderHook(() => useDeleteIssue(deleted.id), { wrapper: wrapperFor(queryClient) });
    await act(() => result.current.mutateAsync({ reason: "Duplicate" }));

    expect(api.delete).toHaveBeenCalledWith(deleted.id, { reason: "Duplicate" });
    expect(queryClient.getQueryData<IssueListData>(issueKeys.list({}))?.pages[0].issues).toEqual([kept]);
    expect(queryClient.getQueryData<IssueListData>(issueKeys.list({ status: "Open" }))?.pages[0].issues).toEqual([]);
  });

  it("keeps the lists as they were when the delete fails", async () => {
    const issue = makeIssue();
    configureIssues({ api: createFakeApi({ delete: jest.fn().mockRejectedValue(new Error("nope")) }) });
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(issueKeys.list({}), listOf([issue]));

    const { result } = await renderHook(() => useDeleteIssue(issue.id), { wrapper: wrapperFor(queryClient) });
    await act(() => result.current.mutateAsync({ reason: "Duplicate" }).catch(() => {}));

    expect(queryClient.getQueryData<IssueListData>(issueKeys.list({}))?.pages[0].issues).toEqual([issue]);
  });
});
