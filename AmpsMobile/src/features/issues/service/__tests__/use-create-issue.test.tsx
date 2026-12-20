import { act, renderHook } from "@testing-library/react-native";

import { configureIssues } from "../configure-issues";
import { issueKeys } from "../issue-keys";
import type { IssueListData } from "../issue-list-cache";
import type { IssueFilters, NewIssue } from "../types";
import { useCreateIssue } from "../use-create-issue";
import { createFakeApi, createTestQueryClient, makeIssue, makePage, wrapperFor } from "./test-helpers";

const NEW_ISSUE: NewIssue = { title: "Cable cut", category: "Cable", source: "Inspection", severity: "High", deviceId: 7 };

function cachedList(filters: IssueFilters): IssueListData {
  return { pages: [makePage([makeIssue()])], pageParams: [null] };
}

async function createIssueWithLists(lists: IssueFilters[]) {
  const created = makeIssue({ status: "Open", category: "Cable" });
  const api = createFakeApi({ create: jest.fn(async () => created) });
  configureIssues({ api });
  const queryClient = createTestQueryClient();
  for (const filters of lists) queryClient.setQueryData(issueKeys.list(filters), cachedList(filters));
  const invalidate = jest.spyOn(queryClient, "invalidateQueries");

  const { result } = await renderHook(() => useCreateIssue(), { wrapper: wrapperFor(queryClient) });
  await act(() => result.current.mutateAsync(NEW_ISSUE));

  const firstIds = (filters: IssueFilters) =>
    queryClient.getQueryData<IssueListData>(issueKeys.list(filters))?.pages[0].issues.map((issue) => issue.id);
  return { api, created, firstIds, invalidate };
}

describe("useCreateIssue", () => {
  it("sends the new issue", async () => {
    const { api } = await createIssueWithLists([]);
    expect(api.create).toHaveBeenCalledWith(NEW_ISSUE);
  });

  it("adds the created issue to the top of every cached list it matches", async () => {
    const { created, firstIds } = await createIssueWithLists([{}, { status: "Open" }]);

    expect(firstIds({})?.[0]).toBe(created.id);
    expect(firstIds({ status: "Open" })?.[0]).toBe(created.id);
  });

  it("leaves lists it doesn't match alone", async () => {
    const { created, firstIds, invalidate } = await createIssueWithLists([{ status: "Resolved" }]);

    expect(firstIds({ status: "Resolved" })).not.toContain(created.id);
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("reloads a searched list, which it can't match here", async () => {
    const { invalidate } = await createIssueWithLists([{ search: "cable" }]);

    expect(invalidate).toHaveBeenCalledWith({ queryKey: issueKeys.list({ search: "cable" }), exact: true });
  });
});
