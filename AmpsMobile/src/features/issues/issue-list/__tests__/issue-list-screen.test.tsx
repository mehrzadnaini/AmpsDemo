import type { ReactElement } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import { configureStations, createMockStationsApi } from "@features/stations";
import { ApiError } from "@utils";

import { configureIssues, type Issue, type IssuesApi } from "../../service";
import { IssueListScreen } from "../issue-list-screen";

const mockRouter = { push: jest.fn() };
jest.mock("expo-router", () => ({ useRouter: () => mockRouter }));

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

function makeIssue(id: string, overrides: Partial<Issue> = {}): Issue {
  return {
    id,
    title: `Issue ${id}`,
    category: "Connector",
    source: "Inspection",
    status: "Open",
    severity: "High",
    station: { id: 1, code: "STO-001", name: "T-Centralen", city: "Stockholm" },
    device: { id: 7, serialNumber: "A2-100001", model: "Aura2" },
    assignedTo: null,
    createdAt: "2026-12-20T08:00:00Z",
    updatedAt: "2026-12-20T08:00:00Z",
    resolvedAt: null,
    version: 1,
    ...overrides,
  };
}

async function renderScreen(list: IssuesApi["list"]) {
  const api = { list: jest.fn(list), get: jest.fn(), update: jest.fn(), create: jest.fn(), delete: jest.fn() };
  configureIssues({ api });
  configureStations({ api: createMockStationsApi() });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const ui: ReactElement = (
    <QueryClientProvider client={queryClient}>
      <IssueListScreen />
    </QueryClientProvider>
  );
  await render(ui);
  return api;
}

describe("IssueListScreen", () => {
  it("opens an issue's details from its row", async () => {
    mockRouter.push.mockClear();
    await renderScreen(async () => ({ issues: [makeIssue("2", { title: "Cable cut" })], nextCursor: null, hasMore: false }));

    await fireEvent.press(await screen.findByRole("button", { name: /^Cable cut\. / }));

    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: "/issues/[id]", params: { id: "2" } });
  });

  it("shows the issues with their station, status and severity", async () => {
    await renderScreen(async () => ({
      issues: [makeIssue("2", { title: "Cable cut", status: "InProgress", severity: "Critical" })],
      nextCursor: null,
      hasMore: false,
    }));

    expect(await screen.findByText("Cable cut")).toBeOnTheScreen();
    expect(screen.getByText("STO-001 · T-Centralen")).toBeOnTheScreen();
    expect(screen.getByText("Connector")).toBeOnTheScreen();
    expect(
      screen.getByLabelText(/^Cable cut\. STO-001 · T-Centralen\. In progress, Critical severity\. Logged /),
    ).toBeOnTheScreen();
  });

  it("opens as cards and switches to a table with paired columns: station and category, status and severity, created and updated", async () => {
    await renderScreen(async () => ({
      issues: [
        makeIssue("2", {
          title: "Cable cut",
          status: "InProgress",
          severity: "Critical",
          createdAt: "2026-12-18T08:00:00Z",
          updatedAt: "2026-12-20T08:00:00Z",
        }),
      ],
      nextCursor: null,
      hasMore: false,
    }));
    await screen.findByText("Cable cut");
    expect(screen.getByText("Display mode:", { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByLabelText("Display mode")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Cards" })).toBeSelected();

    await fireEvent.press(screen.getByRole("button", { name: "Table" }));

    expect(screen.getByRole("button", { name: "Table" })).toBeSelected();
    expect(screen.getByRole("header")).toHaveTextContent("TitleStationCategoryStatusSeverityCreatedUpdated");
    expect(screen.getByText("STO-001")).toBeOnTheScreen();
    expect(screen.getByText("Connector")).toBeOnTheScreen();
    expect(screen.getByText("Critical")).toBeOnTheScreen();
    expect(screen.getByText("In progress")).toBeOnTheScreen();
    expect(screen.getByText("18 Dec 26")).toBeOnTheScreen();
    expect(screen.getByText("20 Dec 26")).toBeOnTheScreen();
  });

  it("starts a fresh list at the top on every switch, without loading the issues again", async () => {
    const api = await renderScreen(async () => ({ issues: [makeIssue("1")], nextCursor: null, hasMore: false }));
    await screen.findByText("Issue 1");
    const cardList = screen.getByTestId("issue-list");

    await fireEvent.press(screen.getByRole("button", { name: "Table" }));
    const tableList = screen.getByTestId("issue-list");
    await fireEvent.press(screen.getByRole("button", { name: "Cards" }));

    expect(tableList).not.toBe(cardList);
    expect(screen.getByTestId("issue-list")).not.toBe(tableList);
    expect(api.list).toHaveBeenCalledTimes(1);
  });

  it("opens an issue's details from its table row", async () => {
    mockRouter.push.mockClear();
    await renderScreen(async () => ({ issues: [makeIssue("2", { title: "Cable cut" })], nextCursor: null, hasMore: false }));
    await screen.findByText("Cable cut");

    await fireEvent.press(screen.getByRole("button", { name: "Table" }));
    await fireEvent.press(screen.getByRole("button", { name: /^Cable cut\. / }));

    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: "/issues/[id]", params: { id: "2" } });
  });

  it("keeps the applied filters when switching to the table", async () => {
    const api = await renderScreen(async () => ({ issues: [makeIssue("1")], nextCursor: null, hasMore: false }));
    await screen.findByText("Issue 1");

    await fireEvent.press(screen.getByRole("button", { name: "Filters" }));
    await fireEvent.press(screen.getByRole("button", { name: "Open" }));
    await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
    await fireEvent.press(screen.getByRole("button", { name: "Table" }));

    expect(screen.getByRole("button", { name: "Filters, 1 active" })).toBeOnTheScreen();
    expect(await screen.findByText("Issue 1")).toBeOnTheScreen();
    expect(api.list).toHaveBeenLastCalledWith(expect.objectContaining({ filters: { status: "Open" } }));
  });

  it("shows no table header when no issues match", async () => {
    await renderScreen(async () => ({ issues: [], nextCursor: null, hasMore: false }));
    await screen.findByText("No issues logged yet.");

    await fireEvent.press(screen.getByRole("button", { name: "Table" }));

    expect(screen.queryByRole("header")).not.toBeOnTheScreen();
    expect(screen.getByText("No issues logged yet.")).toBeOnTheScreen();
  });

  it("asks for the next page well before the end of the list, and only once at a time", async () => {
    const api = await renderScreen(async ({ cursor }) =>
      cursor
        ? { issues: [makeIssue("1", { title: "Older issue" })], nextCursor: "1", hasMore: false }
        : { issues: [makeIssue("2", { title: "Newest issue" })], nextCursor: "2", hasMore: true },
    );
    await screen.findByText("Newest issue");
    const list = screen.getByTestId("issue-list");

    expect(list).toHaveProp("onEndReachedThreshold", 2);
    await fireEvent(list, "onEndReached");
    await fireEvent(list, "onEndReached");

    expect(await screen.findByText("Older issue")).toBeOnTheScreen();
    expect(api.list).toHaveBeenCalledTimes(2);
    expect(api.list).toHaveBeenLastCalledWith({ filters: {}, cursor: "2" });
  });

  it("says when no issues are logged yet", async () => {
    await renderScreen(async () => ({ issues: [], nextCursor: null, hasMore: false }));

    expect(await screen.findByText("No issues logged yet.")).toBeOnTheScreen();
  });

  it("shows the error and loads again on retry", async () => {
    let calls = 0;
    await renderScreen(async () => {
      calls += 1;
      if (calls === 1) throw new ApiError("network");
      return { issues: [makeIssue("1", { title: "Back online" })], nextCursor: null, hasMore: false };
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Can't reach the server. Check your connection and try again.",
    );
    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Back online")).toBeOnTheScreen();
  });

  it("filters with what was applied in the filters modal and shows how many are active", async () => {
    const api = await renderScreen(async ({ filters }) => ({
      issues: filters.status === "Resolved" ? [] : [makeIssue("1")],
      nextCursor: null,
      hasMore: false,
    }));
    await screen.findByText("Issue 1");

    await fireEvent.press(screen.getByRole("button", { name: "Filters" }));
    await fireEvent.press(screen.getByRole("button", { name: "Resolved" }));
    await fireEvent.press(screen.getByRole("button", { name: "Critical" }));
    await fireEvent.press(screen.getByRole("button", { name: "Apply" }));

    expect(await screen.findByText("No issues match these filters.")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Filters, 2 active" })).toBeOnTheScreen();
    expect(api.list).toHaveBeenLastCalledWith(
      expect.objectContaining({ filters: { status: "Resolved", severity: "Critical" } }),
    );
  });

  it("shows only my issues when a My issues filter is applied, named on its chip", async () => {
    const api = await renderScreen(async () => ({ issues: [makeIssue("1")], nextCursor: null, hasMore: false }));
    await screen.findByText("Issue 1");

    await fireEvent.press(screen.getByRole("button", { name: "Filters" }));
    await fireEvent.press(screen.getByRole("button", { name: "Assigned to me" }));
    await fireEvent.press(screen.getByRole("button", { name: "Apply" }));

    await waitFor(() =>
      expect(api.list).toHaveBeenLastCalledWith(expect.objectContaining({ filters: { scope: "Assigned" } })),
    );
    expect(screen.getByLabelText("Remove my issues filter: Assigned to me")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Filters, 1 active" })).toBeOnTheScreen();
  });

  it("removes an applied filter from its chip and the list follows", async () => {
    const api = await renderScreen(async () => ({ issues: [], nextCursor: null, hasMore: false }));
    await screen.findByText("No issues logged yet.");

    await fireEvent.press(screen.getByRole("button", { name: "Filters" }));
    await fireEvent.press(screen.getByRole("button", { name: "Open" }));
    await fireEvent.press(screen.getByRole("button", { name: "Cable" }));
    await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
    await fireEvent.press(await screen.findByRole("button", { name: "Remove status filter: Open" }));

    expect(screen.queryByRole("button", { name: "Remove status filter: Open" })).not.toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Filters, 1 active" })).toBeOnTheScreen();
    await waitFor(() =>
      expect(api.list).toHaveBeenLastCalledWith(expect.objectContaining({ filters: { category: "Cable" } })),
    );

    await fireEvent.press(screen.getByRole("button", { name: "Clear all filters" }));
    expect(screen.getByRole("button", { name: "Filters" })).toBeOnTheScreen();
  });

  it("filters by a city and one of its stations, named on their chips", async () => {
    const api = await renderScreen(async () => ({ issues: [], nextCursor: null, hasMore: false }));
    await screen.findByText("No issues logged yet.");

    await fireEvent.press(screen.getByRole("button", { name: "Filters" }));
    await fireEvent.press(screen.getByRole("menuitem", { name: "Malmö" }));
    await fireEvent.press(await screen.findByRole("menuitem", { name: "Hyllie" }));
    await fireEvent.press(screen.getByRole("button", { name: "Apply" }));

    expect(await screen.findByRole("button", { name: "Remove station filter: Hyllie" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Remove city filter: Malmö" })).toBeOnTheScreen();
    await waitFor(() =>
      expect(api.list).toHaveBeenLastCalledWith(expect.objectContaining({ filters: { city: "Malmo", stationId: 8 } })),
    );
  });

  it("reopens the filters modal with the applied filters, not an abandoned draft", async () => {
    await renderScreen(async () => ({ issues: [], nextCursor: null, hasMore: false }));
    await screen.findByText("No issues logged yet.");

    await fireEvent.press(screen.getByRole("button", { name: "Filters" }));
    await fireEvent.press(screen.getByRole("button", { name: "Open" }));
    await fireEvent.press(screen.getByRole("button", { name: "Close" }));
    await fireEvent.press(screen.getByRole("button", { name: "Filters" }));

    expect(screen.getByRole("button", { name: "Any status" })).toBeSelected();
  });

  it("searches once typing pauses, with the trimmed text, together with the applied filters", async () => {
    const api = await renderScreen(async () => ({ issues: [], nextCursor: null, hasMore: false }));
    await screen.findByText("No issues logged yet.");

    await fireEvent.press(screen.getByRole("button", { name: "Filters" }));
    await fireEvent.press(screen.getByRole("button", { name: "Open" }));
    await fireEvent.press(screen.getByRole("button", { name: "Apply" }));
    await fireEvent.changeText(screen.getByLabelText("Search"), "  cable ");

    await waitFor(() =>
      expect(api.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ filters: { status: "Open", search: "cable" } }),
      ),
    );
    expect(screen.getByRole("button", { name: "Filters, 1 active" })).toBeOnTheScreen();
  });

  it("says the connection is lost when more issues can't load, and loads them on Try again", async () => {
    let isOnline = false;
    await renderScreen(async ({ cursor }) => {
      if (!cursor) return { issues: [makeIssue("2", { title: "Newest issue" })], nextCursor: "2", hasMore: true };
      if (!isOnline) throw new ApiError("network");
      return { issues: [makeIssue("1", { title: "Older issue" })], nextCursor: "1", hasMore: false };
    });
    await screen.findByText("Newest issue");

    await fireEvent(screen.getByTestId("issue-list"), "endReached");

    expect(await screen.findByText("Connection lost")).toBeOnTheScreen();
    expect(screen.getByText(new ApiError("network").message)).toBeOnTheScreen();

    isOnline = true;
    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Older issue")).toBeOnTheScreen();
    expect(screen.queryByText("Connection lost")).not.toBeOnTheScreen();
  });
});
