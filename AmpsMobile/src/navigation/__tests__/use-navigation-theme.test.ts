import { renderHook } from "@testing-library/react-native";
import { DarkTheme, DefaultTheme } from "expo-router";

import { COLORS } from "@amps-ui";

import { useNavigationTheme } from "../use-navigation-theme";

// React Native's Jest preset replaces useColorScheme with a jest.fn; set it per test.
const useColorScheme: jest.Mock = jest.requireMock("react-native/Libraries/Utilities/useColorScheme").default;

describe("useNavigationTheme", () => {
  it("maps the light amps-ui colours onto the navigation theme", async () => {
    useColorScheme.mockReturnValue("light");

    const { result } = await renderHook(() => useNavigationTheme());

    expect(result.current.dark).toBe(DefaultTheme.dark);
    expect(result.current.colors).toEqual({
      primary: COLORS.light.primary,
      background: COLORS.light.background,
      card: COLORS.light.background,
      text: COLORS.light.text,
      border: COLORS.light.border,
      notification: COLORS.light.danger,
    });
  });

  it("uses the dark base theme and dark colours in dark mode", async () => {
    useColorScheme.mockReturnValue("dark");

    const { result } = await renderHook(() => useNavigationTheme());

    expect(result.current.dark).toBe(DarkTheme.dark);
    expect(result.current.colors.text).toBe(COLORS.dark.text);
    expect(result.current.colors.card).toBe(COLORS.dark.background);
  });
});
