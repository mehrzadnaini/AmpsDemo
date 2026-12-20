import { render, screen } from "@testing-library/react-native";
import { useColorScheme } from "react-native";

import { BaseStatusBar } from "../base-status-bar";

jest.mock("expo-status-bar", () => {
  const { Text } = jest.requireActual("react-native");
  return { StatusBar: ({ style }: { style: string }) => <Text>{`status bar: ${style}`}</Text> };
});

jest.mock("react-native/Libraries/Utilities/useColorScheme", () => ({ __esModule: true, default: jest.fn() }));

describe("BaseStatusBar", () => {
  it.each([
    ["light", "dark"],
    ["dark", "light"],
  ] as const)("uses %s-theme-readable icons: %s", async (scheme, style) => {
    jest.mocked(useColorScheme).mockReturnValue(scheme);

    await render(<BaseStatusBar />);

    expect(screen.getByText(`status bar: ${style}`)).toBeOnTheScreen();
  });
});
