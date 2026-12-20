import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import type { AuthUser } from "@features/auth";

import { ApiError } from "@utils";

import { configureIssues, type IssueDetails } from "../../service";
import { issueKeys } from "../../service/issue-keys";
import type { IssueListData } from "../../service/issue-list-cache";
import { createFakeApi, createTestQueryClient, makeIssue, makePage, wrapperFor } from "../../service/__tests__/test-helpers";
import { IssueDetailsScreen } from "../issue-details-screen";

const mockRouter = { back: jest.fn(), push: jest.fn() };
let mockId = "";
jest.mock("expo-router", () => ({ useRouter: () => mockRouter, useLocalSearchParams: () => ({ id: mockId }) }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const REPORTER: AuthUser = { id: 2, name: "Technician 1", email: "technician1@amps.dev", role: "Technician" };
let mockUser: AuthUser | null = REPORTER;
jest.mock("@features/auth", () => ({ useAuth: () => ({ user: mockUser }) }));

const ISSUE = makeIssue({ title: "Cable cut", status: "Resolved", severity: "Critical", resolvedAt: "2026-12-20T12:00:00Z" });
const DETAILS: IssueDetails = {
  issue: ISSUE,
  description: "Cut at the plug.",
  reportedBy: { id: 2, name: "Technician 1" },
  resolutionNote: "Replaced the cable.",
  history: [
    { id: 1, type: "Created", fromStatus: null, toStatus: "Open", changes: [], note: null, changedBy: { id: 2, name: "Technician 1" }, occurredAt: "2026-12-20T08:00:00Z" },
    { id: 2, type: "StatusChanged", fromStatus: "Open", toStatus: "Resolved", changes: [], note: null, changedBy: { id: 3, name: "Technician 2" }, occurredAt: "2026-12-20T12:00:00Z" },
  ],
};

async function renderScreen(get: jest.Mock, { listed = false, remove = jest.fn(async () => undefined) } = {}) {
  mockId = ISSUE.id;
  configureIssues({ api: createFakeApi({ get, delete: remove }) });
  const queryClient = createTestQueryClient();
  if (listed) queryClient.setQueryData<IssueListData>(issueKeys.list({}), { pages: [makePage([ISSUE])], pageParams: [null] });
  const Wrapper = wrapperFor(queryClient);
  await render(
    <Wrapper>
      <IssueDetailsScreen />
    </Wrapper>,
  );
}

describe("IssueDetailsScreen", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
    mockUser = REPORTER;
  });

  it("shows the listed issue at once and its details once they load", async () => {
    let resolve: (details: IssueDetails) => void = () => {};
    await renderScreen(jest.fn(() => new Promise<IssueDetails>((done) => (resolve = done))), { listed: true });

    expect(screen.getByText("Cable cut")).toBeOnTheScreen();
    expect(screen.getByLabelText("Station: STO-001 · T-Centralen, Stockholm")).toBeOnTheScreen();
    expect(screen.getByLabelText("Device: A2-100001 · Aura 2")).toBeOnTheScreen();
    expect(screen.getAllByLabelText("Loading issue details").length).toBeGreaterThan(0);

    resolve(DETAILS);

    expect(await screen.findByText("Cut at the plug.")).toBeOnTheScreen();
    expect(screen.getByLabelText("Reported by: Technician 1")).toBeOnTheScreen();
    expect(screen.getByText("Replaced the cable.")).toBeOnTheScreen();
  });

  it("shows the history newest first", async () => {
    await renderScreen(jest.fn(async () => DETAILS));

    await fireEvent.press(await screen.findByRole("button", { name: "History, 2 events" }));
    const entries = screen.getAllByLabelText(/(Logged|Status changed).*Technician/);

    expect(entries.map((entry) => entry.props.accessibilityLabel)).toEqual([
      expect.stringMatching(/^Status changed: Open → Resolved\. Technician 2, /),
      expect.stringMatching(/^Logged\. Technician 1, /),
    ]);
  });

  it("names monitoring as the reporter of an issue it raised", async () => {
    await renderScreen(jest.fn(async () => ({ ...DETAILS, reportedBy: null })));

    expect(await screen.findByLabelText("Reported by: Monitoring")).toBeOnTheScreen();
  });

  it("says when the issue no longer exists", async () => {
    await renderScreen(
      jest.fn(async () => {
        throw new ApiError("notFound");
      }),
      { listed: true },
    );

    expect(await screen.findByText("This issue was deleted or doesn't exist.")).toBeOnTheScreen();
    expect(screen.queryByText("Cable cut")).not.toBeOnTheScreen();
  });

  it("keeps the listed issue and offers a retry when the details fail", async () => {
    const get = jest.fn().mockRejectedValueOnce(new ApiError("network")).mockResolvedValue(DETAILS);
    await renderScreen(get, { listed: true });

    expect((await screen.findAllByText(new ApiError("network").message)).length).toBeGreaterThan(0);
    expect(screen.getByText("Cable cut")).toBeOnTheScreen();

    await fireEvent.press(screen.getAllByRole("button", { name: "Try again" })[0]);

    expect(await screen.findByText("Cut at the plug.")).toBeOnTheScreen();
  });

  it("offers a retry when nothing could be shown", async () => {
    await renderScreen(
      jest.fn(async () => {
        throw new ApiError("server");
      }),
    );

    expect(await screen.findByRole("button", { name: "Try again" })).toBeOnTheScreen();
    expect(screen.queryByText("Cable cut")).not.toBeOnTheScreen();
  });

  it("goes back", async () => {
    await renderScreen(jest.fn(async () => DETAILS));

    await fireEvent.press(screen.getByRole("button", { name: "Back" }));

    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });

  it("keeps the history closed until it's opened", async () => {
    await renderScreen(jest.fn(async () => DETAILS));

    const header = await screen.findByRole("button", { name: "History, 2 events" });

    expect(header).toBeCollapsed();
    expect(screen.queryByLabelText(/^Logged\./)).not.toBeOnTheScreen();
  });

  it("offers Edit only once the details are loaded", async () => {
    await renderScreen(jest.fn(() => new Promise<IssueDetails>(() => {})), { listed: true });

    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeOnTheScreen();
  });

  it("opens the edit screen for the issue", async () => {
    await renderScreen(jest.fn(async () => DETAILS));

    await fireEvent.press(await screen.findByRole("button", { name: "Edit" }));

    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: "/issues/[id]/edit", params: { id: ISSUE.id } });
  });

  describe("who may edit", () => {
    it.each([
      ["the reporter", DETAILS, REPORTER],
      ["the assignee", { ...DETAILS, issue: { ...ISSUE, assignedTo: { id: 3, name: "Technician 2" } } }, { ...REPORTER, id: 3 }],
      ["an admin", DETAILS, { ...REPORTER, id: 9, role: "Admin" as const }],
    ])("offers Edit to %s", async (_who, details, user) => {
      mockUser = user;
      await renderScreen(jest.fn(async () => details));

      expect(await screen.findByRole("button", { name: "Edit" })).toBeOnTheScreen();
    });

    it("offers no actions to another technician", async () => {
      mockUser = { ...REPORTER, id: 3 };
      await renderScreen(jest.fn(async () => DETAILS));

      await screen.findByText("Cut at the plug.");
      expect(screen.queryByRole("button", { name: "Edit" })).not.toBeOnTheScreen();
      expect(screen.queryByRole("button", { name: "Delete" })).not.toBeOnTheScreen();
    });
  });

  describe("deleting", () => {
    it.each([
      ["the reporter", REPORTER],
      ["an admin", { ...REPORTER, id: 9, role: "Admin" as const }],
    ])("offers Delete to %s", async (_who, user) => {
      mockUser = user;
      await renderScreen(jest.fn(async () => DETAILS));

      expect(await screen.findByRole("button", { name: "Delete" })).toBeOnTheScreen();
    });

    it.each([
      ["another technician", { ...DETAILS }, { ...REPORTER, id: 3 }],
      ["a technician, when monitoring raised the issue", { ...DETAILS, reportedBy: null }, REPORTER],
    ])("hides Delete from %s", async (_who, details, user) => {
      mockUser = user;
      await renderScreen(jest.fn(async () => details));

      await screen.findByText("Cut at the plug.");
      expect(screen.queryByRole("button", { name: "Delete" })).not.toBeOnTheScreen();
    });

    const openSheet = async () => fireEvent.press(await screen.findByRole("button", { name: "Delete" }));
    const sheetDelete = () => screen.getAllByRole("button", { name: "Delete" }).at(-1)!;
    const chooseReason = (name: string) => fireEvent.press(screen.getByRole("menuitem", { name }));

    it("asks for a reason before deleting, and goes back once it's deleted", async () => {
      const remove = jest.fn(async () => undefined);
      await renderScreen(jest.fn(async () => DETAILS), { remove });
      await openSheet();

      expect(sheetDelete()).toBeDisabled();

      await chooseReason("Duplicate of another issue");
      await fireEvent.changeText(screen.getByLabelText("Note (optional)"), "  Same as yesterday's  ");
      await fireEvent.press(sheetDelete());

      await waitFor(() => expect(mockRouter.back).toHaveBeenCalledTimes(1));
      expect(remove).toHaveBeenCalledWith(ISSUE.id, { reason: "Duplicate", note: "Same as yesterday's" });
    });

    it("needs a note when the reason is Other", async () => {
      await renderScreen(jest.fn(async () => DETAILS));
      await openSheet();

      await chooseReason("Other");

      expect(sheetDelete()).toBeDisabled();

      await fireEvent.changeText(screen.getByLabelText("Note"), "Charger was replaced");

      expect(sheetDelete()).toBeEnabled();
    });

    it("keeps the issue when the delete is canceled", async () => {
      const remove = jest.fn(async () => undefined);
      await renderScreen(jest.fn(async () => DETAILS), { remove });
      await openSheet();

      await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));

      expect(remove).not.toHaveBeenCalled();
      expect(mockRouter.back).not.toHaveBeenCalled();
    });

    it("stays in the sheet and says why when the delete fails", async () => {
      const remove = jest.fn().mockRejectedValue(new ApiError("forbidden"));
      await renderScreen(jest.fn(async () => DETAILS), { remove });
      await openSheet();
      await chooseReason("Test entry");

      await fireEvent.press(sheetDelete());

      expect(await screen.findByText(new ApiError("forbidden").message)).toBeOnTheScreen();
      expect(mockRouter.back).not.toHaveBeenCalled();
    });
  });
});
