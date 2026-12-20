import { act, renderHook } from "@testing-library/react-native";

import { configureIssues } from "../configure-issues";
import { issueKeys } from "../issue-keys";
import type { IssueListData } from "../issue-list-cache";
import type { IssueDetails, IssueUpdate } from "../types";
import { useUpdateIssue } from "../use-update-issue";
import { createFakeApi, createTestQueryClient, makeIssue, makePage, wrapperFor } from "./test-helpers";

const listOf = (issues = [makeIssue()]): IssueListData => ({ pages: [makePage(issues)], pageParams: [null] });

describe("useUpdateIssue", () => {
  it("saves the edit and shows the saved issue in its details and the lists it still belongs in", async () => {
    const old = makeIssue({ status: "Open" });
    const saved: IssueDetails = { issue: { ...old, status: "Resolved", version: 2 }, description: null, reportedBy: null, resolutionNote: "Done", history: [] };
    const api = createFakeApi({ update: jest.fn(async () => saved) });
    configureIssues({ api });
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(issueKeys.list({}), listOf([old]));
    queryClient.setQueryData(issueKeys.list({ status: "Open" }), listOf([old]));
    queryClient.setQueryData(issueKeys.list({ search: "cable" }), listOf([old]));
    const invalidate = jest.spyOn(queryClient, "invalidateQueries");
    const update: IssueUpdate = { title: old.title, category: old.category, severity: old.severity, status: "Resolved", assignedToId: null, resolutionNote: "Done", version: 1 };

    const { result } = await renderHook(() => useUpdateIssue(old.id), { wrapper: wrapperFor(queryClient) });
    await act(() => result.current.mutateAsync(update));

    expect(api.update).toHaveBeenCalledWith(old.id, update);
    expect(queryClient.getQueryData(issueKeys.detail(old.id))).toEqual(saved);
    expect(queryClient.getQueryData<IssueListData>(issueKeys.list({}))?.pages[0].issues).toEqual([saved.issue]);
    expect(queryClient.getQueryData<IssueListData>(issueKeys.list({ status: "Open" }))?.pages[0].issues).toEqual([]);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: issueKeys.list({ search: "cable" }), exact: true });
  });
});
