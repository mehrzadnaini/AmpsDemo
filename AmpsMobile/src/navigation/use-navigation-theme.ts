import { DarkTheme, DefaultTheme, type Theme as NavigationTheme } from "expo-router";

import { useTheme } from "@amps-ui";

export function useNavigationTheme(): NavigationTheme {
  const { scheme, colors } = useTheme();
  const base = scheme === "dark" ? DarkTheme : DefaultTheme;

  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.border,
      notification: colors.danger,
    },
  };
}
