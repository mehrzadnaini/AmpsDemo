import { renderHook, waitFor } from "@testing-library/react-native";

import { ApiError } from "@utils";

import { configureIssues } from "../configure-issues";
import { issueKeys } from "../issue-keys";
import type { IssueListData } from "../issue-list-cache";
import type { IssueDetails } from "../types";
import { useIssueDetails } from "../use-issue-details";
import { createFakeApi, createTestQueryClient, makeIssue, makePage, wrapperFor } from "./test-helpers";

function detailsFor(issue = makeIssue()): IssueDetails {
  return { issue, description: "Cracked casing", reportedBy: null, resolutionNote: null, history: [] };
}

describe("useIssueDetails", () => {
  it("shows the issue from the list straight away, then the fresh details", async () => {
    const listed = makeIssue({ status: "Open" });
    const fresh = detailsFor({ ...listed, status: "InProgress" });
    const api = createFakeApi({ get: jest.fn(async () => fresh) });
    configureIssues({ api });
    const queryClient = createTestQueryClient();
    queryClient.setQueryData<IssueListData>(issueKeys.list({}), { pages: [makePage([listed])], pageParams: [null] });

    const { result } = await renderHook(() => useIssueDetails(listed.id), { wrapper: wrapperFor(queryClient) });

    expect(result.current.issue).toEqual(listed);
    await waitFor(() => expect(result.current.details).toEqual(fresh));
    expect(result.current.issue?.status).toBe("InProgress");
    expect(api.get).toHaveBeenCalledWith(listed.id);
  });

  it("has no issue until the details load when no list has it", async () => {
    const details = detailsFor();
    configureIssues({ api: createFakeApi({ get: jest.fn(async () => details) }) });

    const { result } = await renderHook(() => useIssueDetails(details.issue.id), { wrapper: wrapperFor(createTestQueryClient()) });

    expect(result.current.issue).toBeUndefined();
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.issue).toEqual(details.issue));
  });

  it("reports a failure and keeps the listed issue", async () => {
    const listed = makeIssue();
    configureIssues({
      api: createFakeApi({
        get: jest.fn(async () => {
          throw new ApiError("notFound");
        }),
      }),
    });
    const queryClient = createTestQueryClient();
    queryClient.setQueryData<IssueListData>(issueKeys.list({}), { pages: [makePage([listed])], pageParams: [null] });

    const { result } = await renderHook(() => useIssueDetails(listed.id), { wrapper: wrapperFor(queryClient) });

    await waitFor(() => expect(result.current.error).toBeInstanceOf(ApiError));
    expect(result.current.issue).toEqual(listed);
    expect(result.current.details).toBeUndefined();
  });
});
