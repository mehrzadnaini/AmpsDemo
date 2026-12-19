import type { TextStyle } from "react-native";

const lightColors = {
  background: "#FFFFFF",
  surface: "#F4F4F5",
  text: "#111111",
  textMuted: "#6B6B70",
  border: "#E2E2E5",
  primary: "#111111",
  onPrimary: "#FFFFFF",
  danger: "#C62828",
  onDanger: "#FFFFFF",
};

export type ThemeColors = typeof lightColors;
export type ColorName = keyof ThemeColors;

const darkColors: ThemeColors = {
  background: "#000000",
  surface: "#1C1C1E",
  text: "#F5F5F5",
  textMuted: "#A1A1A6",
  border: "#2C2C2E",
  primary: "#FFFFFF",
  onPrimary: "#000000",
  danger: "#EF5350",
  onDanger: "#FFFFFF",
};

export const COLORS = { light: lightColors, dark: darkColors } as const;

export const SPACING = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export type SpacingToken = keyof typeof SPACING;

export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 16,
} as const;

export const TYPOGRAPHY = {
  title: { fontSize: 24, lineHeight: 30, fontWeight: "700" },
  subtitle: { fontSize: 18, lineHeight: 24, fontWeight: "600" },
  body: { fontSize: 16, lineHeight: 22, fontWeight: "400" },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: "400" },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof TYPOGRAPHY;

/** In points (Apple HIG 44pt, Material 48dp). */
export const MIN_TOUCH_SIZE = 44;
