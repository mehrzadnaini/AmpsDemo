import { fireEvent, render, screen } from "@testing-library/react-native";

import { NewIssueScreen } from "../new-issue-screen";

const mockRouter = { push: jest.fn() };
jest.mock("expo-router", () => ({ useRouter: () => mockRouter }));

describe("NewIssueScreen", () => {
  beforeEach(() => mockRouter.push.mockClear());

  it("opens the manual form from the manual entry card", async () => {
    await render(<NewIssueScreen />);

    expect(screen.getByText("Manual entry")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Fill in the form" }));

    expect(mockRouter.push).toHaveBeenCalledWith("/new-issue/manual");
  });

  it("shows the QR code, Bluetooth and station record cards as under construction, with no action", async () => {
    await render(<NewIssueScreen />);

    expect(screen.getByLabelText(/^Device QR code, under construction\./)).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Bluetooth, under construction\./)).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Station record, under construction\./)).toBeOnTheScreen();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
