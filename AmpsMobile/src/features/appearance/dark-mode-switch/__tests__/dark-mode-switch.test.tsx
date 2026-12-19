import { fireEvent, render, screen } from "@testing-library/react-native";

import { configureAppearance } from "../../service";
import { DarkModeSwitch } from "../dark-mode-switch";

// React Native's Jest preset replaces useColorScheme with a jest.fn; set it per test.
const useColorScheme: jest.Mock = jest.requireMock("react-native/Libraries/Utilities/useColorScheme").default;

function setUp() {
  const applyColorScheme = jest.fn();
  const save = jest.fn(async () => {});
  configureAppearance({ storage: { load: async () => null, save }, applyColorScheme });
  return { applyColorScheme, save };
}

describe("DarkModeSwitch", () => {
  it("is on when the app is in dark mode", async () => {
    useColorScheme.mockReturnValue("dark");
    setUp();

    await render(<DarkModeSwitch />);

    expect(screen.getByRole("switch", { name: "Dark mode" })).toBeChecked();
  });

  it("switches to dark mode and remembers it", async () => {
    useColorScheme.mockReturnValue("light");
    const { applyColorScheme, save } = setUp();
    await render(<DarkModeSwitch />);

    await fireEvent.press(screen.getByRole("switch", { name: "Dark mode" }));

    expect(applyColorScheme).toHaveBeenCalledWith("dark");
    expect(save).toHaveBeenCalledWith("dark");
  });
});
