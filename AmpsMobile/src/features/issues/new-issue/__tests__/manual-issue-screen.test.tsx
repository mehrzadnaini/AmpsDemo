import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import { configureStations, createMockStationsApi, type Device, type Station } from "@features/stations";
import { ApiError } from "@utils";

import { configureIssues, type IssuesApi } from "../../service";
import { createFakeApi, makeIssue } from "../../service/__tests__/test-helpers";
import { ManualIssueScreen } from "../manual-issue-screen";

const mockRouter = { back: jest.fn(), navigate: jest.fn() };
jest.mock("expo-router", () => ({ useRouter: () => mockRouter }));

const STATIONS: Station[] = [
  { id: 6, code: "STO-006", name: "Hammarby Sjöstad", city: "Stockholm", isActive: false },
  { id: 8, code: "MMX-001", name: "Hyllie", city: "Malmo", isActive: true },
  { id: 9, code: "OSL-001", name: "Oslo S", city: "Oslo", isActive: true },
];
const DEVICES: Device[] = [
  { id: 70, stationId: 8, serialNumber: "DP-100020", model: "DawnProfessional", isActive: true },
  { id: 71, stationId: 8, serialNumber: "LU-100018", model: "Luna", isActive: false },
  { id: 80, stationId: 9, serialNumber: "A2-100022", model: "Aura2", isActive: true },
];

async function renderScreen(overrides: Partial<IssuesApi> = {}) {
  const api = createFakeApi(overrides);
  configureIssues({ api });
  configureStations({ api: createMockStationsApi({ stations: STATIONS, devices: DEVICES }) });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <ManualIssueScreen />
    </QueryClientProvider>,
  );
  return api;
}

const press = async (name: string) => fireEvent.press(await screen.findByRole("button", { name }));
const choose = async (name: string) => fireEvent.press(await screen.findByRole("menuitem", { name }));

async function fillIn() {
  await fireEvent.changeText(screen.getByLabelText("Title"), "  Cable cut  ");
  await fireEvent.changeText(screen.getByLabelText("Description (optional)"), "Cut at the plug.");
  await choose("Cable");
  await choose("High");
  await choose("Hyllie");
  await choose("DP-100020 · Dawn Professional");
}

describe("ManualIssueScreen", () => {
  beforeEach(() => {
    mockRouter.back.mockClear();
    mockRouter.navigate.mockClear();
  });

  it("keeps Create issue disabled and says what's still needed until every required field is set", async () => {
    const api = await renderScreen();
    const createButton = () => screen.getByRole("button", { name: "Create issue" });

    expect(await screen.findByText("Still needed: title, category, severity, station, device")).toBeOnTheScreen();
    expect(createButton()).toBeDisabled();

    await fireEvent.changeText(screen.getByLabelText("Title"), "x");
    await choose("Cable");
    await choose("High");
    await choose("Hyllie");
    expect(screen.getByText("Still needed: title, device")).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText("Title"), "Cable cut");
    await choose("DP-100020 · Dawn Professional");

    expect(createButton()).toBeEnabled();
    expect(screen.queryByText(/^Still needed/)).not.toBeOnTheScreen();
    await fireEvent.press(createButton());
    await waitFor(() => expect(api.create).toHaveBeenCalledTimes(1));
  });

  it("doesn't count a title of spaces", async () => {
    await renderScreen();

    await fillIn();
    await fireEvent.changeText(screen.getByLabelText("Title"), "   ");

    expect(screen.getByText("Still needed: title")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Create issue" })).toBeDisabled();
  });

  it("creates the issue with the trimmed text and the chosen device, then goes to the issue list", async () => {
    const api = await renderScreen();

    await fillIn();
    await press("Create issue");

    await waitFor(() => expect(mockRouter.navigate).toHaveBeenCalledWith("/"));
    expect(api.create).toHaveBeenCalledWith({
      title: "Cable cut",
      description: "Cut at the plug.",
      category: "Cable",
      source: "Inspection",
      severity: "High",
      deviceId: 70,
    });
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });

  it("leaves out a blank description", async () => {
    const api = await renderScreen();

    await fillIn();
    await fireEvent.changeText(screen.getByLabelText("Description (optional)"), "   ");
    await press("Create issue");

    await waitFor(() => expect(api.create).toHaveBeenCalledWith(expect.objectContaining({ description: undefined })));
  });

  it("offers only active stations and devices, and the devices of the chosen station", async () => {
    await renderScreen();

    expect(await screen.findByRole("menuitem", { name: "Oslo S" })).toBeOnTheScreen();
    expect(screen.queryByRole("menuitem", { name: "Hammarby Sjöstad" })).not.toBeOnTheScreen();
    expect(screen.getByRole("combobox", { name: "Device" })).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "Device" })).toHaveAccessibilityValue({ text: "Choose a station first" });

    await choose("Hyllie");

    expect(await screen.findByRole("menuitem", { name: "DP-100020 · Dawn Professional" })).toBeOnTheScreen();
    expect(screen.getByRole("combobox", { name: "Device" })).not.toBeDisabled();
    expect(screen.queryByRole("menuitem", { name: "LU-100018 · Luna" })).not.toBeOnTheScreen();
    expect(screen.queryByRole("menuitem", { name: "A2-100022 · Aura 2" })).not.toBeOnTheScreen();
  });

  it("asks for a device again after the station changes", async () => {
    await renderScreen();

    await fillIn();
    await choose("Oslo S");

    expect(screen.getByRole("combobox", { name: "Device" })).toHaveAccessibilityValue({ text: "Choose a device" });
    expect(screen.getByText("Still needed: device")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Create issue" })).toBeDisabled();
  });

  it("shows the API's device error on the device field", async () => {
    await renderScreen({
      create: jest.fn(async () => {
        throw new ApiError("validation", "INVALID_DEVICE", 400, { device_id: ["INVALID_DEVICE"] });
      }),
    });

    await fillIn();
    await press("Create issue");

    expect(await screen.findByText("This device can't be used. Choose another one.")).toBeOnTheScreen();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it("shows any other failure under the form and lets the user try again", async () => {
    const create = jest
      .fn<ReturnType<IssuesApi["create"]>, Parameters<IssuesApi["create"]>>()
      .mockRejectedValueOnce(new ApiError("server"))
      .mockResolvedValueOnce(makeIssue());
    await renderScreen({ create });

    await fillIn();
    await press("Create issue");
    expect(await screen.findByText(new ApiError("server").message)).toBeOnTheScreen();

    await press("Create issue");
    await waitFor(() => expect(mockRouter.navigate).toHaveBeenCalledWith("/"));
  });

  it("goes back without creating anything", async () => {
    const api = await renderScreen();

    await press("Back");

    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    expect(api.create).not.toHaveBeenCalled();
  });
});
