import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";

import type { AuthUser } from "@features/auth";
import { ApiError } from "@utils";

import { configureIssues, type IssueDetails } from "../../service";
import { createFakeApi, createTestQueryClient, makeIssue, wrapperFor } from "../../service/__tests__/test-helpers";
import { IssueEditScreen } from "../issue-edit-screen";

type MockGuard = { isActive: boolean; onBlocked: (event: { data: { action: object }; repeat(): void }) => void };

const mockLeft = jest.fn();
const mockGuard: MockGuard = { isActive: false, onBlocked: () => {} };
let mockId = "";
const mockRouter = {
  back: jest.fn(() => {
    if (mockGuard.isActive) mockGuard.onBlocked({ data: { action: {} }, repeat: mockLeft });
    else mockLeft();
  }),
};
jest.mock("expo-router", () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => ({ id: mockId }),
  usePreventRemove: (isActive: boolean, onBlocked: MockGuard["onBlocked"]) => {
    mockGuard.isActive = isActive;
    mockGuard.onBlocked = onBlocked;
    return () => {
      mockGuard.isActive = false;
    };
  },
}));

const REPORTER: AuthUser = { id: 2, name: "Technician 1", email: "technician1@amps.dev", role: "Technician" };
let mockUser: AuthUser = REPORTER;
jest.mock("@features/auth", () => ({ useAuth: () => ({ user: mockUser }) }));

const ISSUE = makeIssue({ title: "Cable cut", status: "Open", severity: "Critical", version: 7 });
const DETAILS: IssueDetails = {
  issue: ISSUE,
  description: "Cut at the plug.",
  reportedBy: { id: 2, name: "Technician 1" },
  resolutionNote: null,
  history: [],
};

const choose = (name: string) => fireEvent.press(screen.getByRole("menuitem", { name }));
const saveButton = () => screen.getByRole("button", { name: "Save" });
const pressDiscard = () =>
  jest.spyOn(Alert, "alert").mockImplementation((_title, _message, buttons) => {
    buttons?.find((button) => button.text === "Discard")?.onPress?.();
  });

async function renderScreen({ get = jest.fn(async () => DETAILS), update = jest.fn(async () => DETAILS) } = {}) {
  mockId = ISSUE.id;
  configureIssues({ api: createFakeApi({ get, update }) });
  const Wrapper = wrapperFor(createTestQueryClient());
  await render(
    <Wrapper>
      <IssueEditScreen />
    </Wrapper>,
  );
  return { get, update };
}

async function renderLoaded(options?: Parameters<typeof renderScreen>[0]) {
  const mocks = await renderScreen(options);
  await screen.findByLabelText("Title");
  return mocks;
}

describe("IssueEditScreen", () => {
  it("says who may edit instead of showing the form to anyone else", async () => {
    mockUser = { ...REPORTER, id: 3 };
    await renderScreen();

    expect(await screen.findByText("Only an admin, the reporter or the assignee can edit this issue.")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeOnTheScreen();
  });

  beforeEach(() => {
    mockUser = REPORTER;
    jest.restoreAllMocks();
    jest.clearAllMocks();
    mockGuard.isActive = false;
  });

  it("shows a spinner until the issue loads", async () => {
    await renderScreen({ get: jest.fn(() => new Promise<IssueDetails>(() => {})) });

    expect(screen.getByText("Edit issue")).toBeOnTheScreen();
    expect(screen.getByLabelText("Loading issue")).toBeOnTheScreen();
  });

  it("offers a retry when the issue fails to load", async () => {
    const get = jest.fn().mockRejectedValueOnce(new ApiError("server")).mockResolvedValue(DETAILS);
    await renderScreen({ get });

    await fireEvent.press(await screen.findByRole("button", { name: "Try again" }));

    expect(await screen.findByLabelText("Title")).toHaveDisplayValue("Cable cut");
  });

  it("starts from the issue's values, with Save disabled until something changes", async () => {
    await renderLoaded();

    expect(screen.getByLabelText("Title")).toHaveDisplayValue("Cable cut");
    expect(screen.getByRole("combobox", { name: "Severity" })).toHaveAccessibilityValue({ text: "Critical" });
    expect(screen.getByRole("combobox", { name: "Status" })).toHaveAccessibilityValue({ text: "Open" });
    expect(saveButton()).toBeDisabled();
    expect(screen.getByRole("button", { name: "Abort" })).toBeEnabled();
  });

  it("saves the severity, status and resolution note with the version it started from, then goes back to the issue", async () => {
    const alert = jest.spyOn(Alert, "alert");
    const { update } = await renderLoaded();

    expect(screen.queryByLabelText("Resolution note (optional)")).not.toBeOnTheScreen();
    await choose("Low");
    await choose("Resolved");
    await fireEvent.changeText(screen.getByLabelText("Resolution note (optional)"), " Replaced the cable. ");
    await fireEvent.press(saveButton());

    await waitFor(() => expect(mockLeft).toHaveBeenCalledTimes(1));
    expect(alert).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledWith(ISSUE.id, {
      title: "Cable cut",
      description: "Cut at the plug.",
      category: ISSUE.category,
      severity: "Low",
      status: "Resolved",
      assignedToId: null,
      resolutionNote: "Replaced the cable.",
      version: 7,
    });
  });

  it("still leaves without asking when going back is handled after the save has settled", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    mockRouter.back.mockImplementationOnce(() => {
      setTimeout(() => {
        if (mockGuard.isActive) mockGuard.onBlocked({ data: { action: {} }, repeat: mockLeft });
        else mockLeft();
      }, 0);
    });
    await renderLoaded();

    await choose("High");
    await fireEvent.press(saveButton());

    await waitFor(() => expect(mockRouter.back).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(mockLeft.mock.calls.length + alert.mock.calls.length).toBeGreaterThan(0));
    expect(alert).not.toHaveBeenCalled();
    expect(mockLeft).toHaveBeenCalledTimes(1);
  });

  it("keeps Save disabled while the title is too short", async () => {
    await renderLoaded();

    await fireEvent.changeText(screen.getByLabelText("Title"), " x ");

    expect(saveButton()).toBeDisabled();
  });

  it.each(["Abort", "Back"])("%s goes back to the issue without asking when nothing changed", async (name) => {
    const alert = jest.spyOn(Alert, "alert");
    await renderLoaded();

    await fireEvent.press(screen.getByRole("button", { name }));

    expect(alert).not.toHaveBeenCalled();
    expect(mockLeft).toHaveBeenCalledTimes(1);
  });

  it.each(["Abort", "Back"])("%s asks before discarding changes", async (name) => {
    const alert = pressDiscard();
    const { update } = await renderLoaded();

    await choose("High");
    await fireEvent.press(screen.getByRole("button", { name }));

    expect(alert).toHaveBeenCalledWith("Discard your changes?", expect.any(String), expect.any(Array));
    expect(mockLeft).toHaveBeenCalledTimes(1);
    expect(update).not.toHaveBeenCalled();
  });

  it("stays when the technician keeps editing", async () => {
    jest.spyOn(Alert, "alert").mockImplementation(() => {});
    await renderLoaded();

    await choose("High");
    await fireEvent.press(screen.getByRole("button", { name: "Abort" }));

    expect(mockLeft).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox", { name: "Severity" })).toHaveAccessibilityValue({ text: "High" });
  });

  it("explains a conflict, then reloads the issue and goes back to it", async () => {
    const alert = jest.spyOn(Alert, "alert");
    const { get } = await renderLoaded({
      update: jest.fn(async () => {
        throw new ApiError("conflict", "CONCURRENCY_CONFLICT");
      }),
    });

    await choose("High");
    await fireEvent.press(saveButton());

    expect(await screen.findByText(/^Someone else changed this issue while you were editing\./)).toBeOnTheScreen();
    expect(saveButton()).toBeDisabled();
    await fireEvent.press(screen.getByRole("button", { name: "Reload issue" }));

    expect(mockLeft).toHaveBeenCalledTimes(1);
    expect(alert).not.toHaveBeenCalled();
    await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
  });

  it("shows the API's field error on its field", async () => {
    await renderLoaded({
      update: jest.fn(async () => {
        throw new ApiError("validation", "Invalid", 400, { title: ["The title is taken."] });
      }),
    });

    await fireEvent.changeText(screen.getByLabelText("Title"), "Cable cut again");
    await fireEvent.press(saveButton());

    expect(await screen.findByText("The title is taken.")).toBeOnTheScreen();
    expect(mockLeft).not.toHaveBeenCalled();
  });
});
