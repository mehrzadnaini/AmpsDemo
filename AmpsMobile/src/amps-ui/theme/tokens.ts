import type { TextStyle } from "react-native";

const lightColors = {
  background: "#FFFFFF",
  surface: "#F4F4F5",
  text: "#111111",
  textMuted: "#6B6B70",
  border: "#E2E2E5",
  separator: "#C7C7CC",
  primary: "#111111",
  onPrimary: "#FFFFFF",
  danger: "#C62828",
  onDanger: "#FFFFFF",
  infoSoft: "#E3F0FF",
  onInfoSoft: "#0B4A8F",
  warningSoft: "#FFF1D6",
  onWarningSoft: "#8A5300",
  dangerSoft: "#FDE4E4",
  onDangerSoft: "#A31515",
  successSoft: "#E3F5E8",
  onSuccessSoft: "#1B6B32",
};

export type ThemeColors = typeof lightColors;
export type ColorName = keyof ThemeColors;

const darkColors: ThemeColors = {
  background: "#000000",
  surface: "#1C1C1E",
  text: "#F5F5F5",
  textMuted: "#A1A1A6",
  border: "#2C2C2E",
  separator: "#48484A",
  primary: "#FFFFFF",
  onPrimary: "#000000",
  danger: "#EF5350",
  onDanger: "#FFFFFF",
  infoSoft: "#0E2A47",
  onInfoSoft: "#9CCBFF",
  warningSoft: "#3D2A05",
  onWarningSoft: "#FFCC70",
  dangerSoft: "#4A1414",
  onDangerSoft: "#FF9C9C",
  successSoft: "#0F3319",
  onSuccessSoft: "#8FE0A6",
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

/** Font sizes for BaseText's `size`, each with its line height; they override a variant's size and keep its weight. */
export const FONT_SIZE = {
  xs: { fontSize: 12, lineHeight: 16 },
  sm: { fontSize: 13, lineHeight: 18 },
  md: { fontSize: 16, lineHeight: 22 },
  lg: { fontSize: 18, lineHeight: 24 },
  xl: { fontSize: 24, lineHeight: 30 },
  xxl: { fontSize: 32, lineHeight: 38 },
} as const satisfies Record<string, TextStyle>;

export type FontSizeToken = keyof typeof FONT_SIZE;

/** In points. The line that sets a screen's regions apart (toolbar, tab bar); a hairline is too faint for that. */
export const SEPARATOR_WIDTH = 1;

/** In points (Apple HIG 44pt, Material 48dp). */
export const MIN_TOUCH_SIZE = 44;
