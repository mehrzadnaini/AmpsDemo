import { useColorScheme } from "react-native";

import { COLORS, type ThemeColors } from "./tokens";

export type ColorScheme = "light" | "dark";

export type Theme = {
  scheme: ColorScheme;
  colors: ThemeColors;
};

export function useTheme(): Theme {
  const scheme: ColorScheme = useColorScheme() === "dark" ? "dark" : "light";
  return { scheme, colors: COLORS[scheme] };
}
