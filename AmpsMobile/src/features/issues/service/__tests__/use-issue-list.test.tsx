import { act, renderHook, waitFor } from "@testing-library/react-native";

import { ApiError } from "@utils";

import { configureIssues } from "../configure-issues";
import { issueKeys } from "../issue-keys";
import { useIssueList } from "../use-issue-list";
import { createFakeApi, createTestQueryClient, makeIssue, makePage, wrapperFor } from "./test-helpers";

async function renderList(api = createFakeApi(), filters = {}) {
  configureIssues({ api });
  const queryClient = createTestQueryClient();
  const view = await renderHook(() => useIssueList(filters), { wrapper: wrapperFor(queryClient) });
  return { api, queryClient, ...view };
}

describe("useIssueList", () => {
  it("loads the first page with the filters", async () => {
    const issue = makeIssue();
    const api = createFakeApi({ list: jest.fn(async () => makePage([issue])) });

    const { result } = await renderList(api, { status: "Open" });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.issues).toEqual([issue]);
    expect(result.current.hasMore).toBe(false);
    expect(api.list).toHaveBeenCalledWith({ filters: { status: "Open" }, cursor: undefined });
  });

  it("loads the next page from the previous page's cursor", async () => {
    const [second, first] = [makeIssue(), makeIssue()];
    const api = createFakeApi({
      list: jest.fn(async ({ cursor }) => (cursor ? makePage([second]) : makePage([first], true))),
    });
    const { result } = await renderList(api);
    await waitFor(() => expect(result.current.hasMore).toBe(true));

    await act(async () => result.current.loadMore());

    await waitFor(() => expect(result.current.issues).toEqual([first, second]));
    expect(api.list).toHaveBeenLastCalledWith({ filters: {}, cursor: first.id });
    expect(result.current.hasMore).toBe(false);
  });

  it("exposes a failed load as the error", async () => {
    const api = createFakeApi({ list: jest.fn(async () => Promise.reject(new ApiError("network"))) });

    const { result } = await renderList(api);

    await waitFor(() => expect(result.current.error).toBeInstanceOf(ApiError));
    expect(result.current.issues).toEqual([]);
  });

  describe("polling for new issues", () => {
    it("adds issues created after the newest one to the top", async () => {
      const existing = makeIssue();
      const created = makeIssue();
      const api = createFakeApi({
        list: jest.fn(async ({ direction }) => (direction === "newer" ? makePage([created]) : makePage([existing]))),
      });
      const { result, queryClient } = await renderList(api);
      await waitFor(() => expect(result.current.issues).toEqual([existing]));

      await act(() => queryClient.refetchQueries({ queryKey: issueKeys.newerThanList({}) }));

      expect(api.list).toHaveBeenLastCalledWith({ filters: {}, cursor: existing.id, direction: "newer", limit: 100 });
      await waitFor(() => expect(result.current.issues).toEqual([created, existing]));
    });

    it("reloads the list instead when more new issues are waiting than one poll returns", async () => {
      const existing = makeIssue();
      const api = createFakeApi({
        list: jest.fn(async ({ direction }) =>
          direction === "newer" ? makePage([makeIssue()], true) : makePage([existing]),
        ),
      });
      const { result, queryClient } = await renderList(api);
      await waitFor(() => expect(result.current.issues).toEqual([existing]));
      api.list.mockClear();

      await act(() => queryClient.refetchQueries({ queryKey: issueKeys.newerThanList({}) }));

      await waitFor(() => expect(api.list).toHaveBeenCalledWith({ filters: {}, cursor: undefined }));
    });
  });
});
