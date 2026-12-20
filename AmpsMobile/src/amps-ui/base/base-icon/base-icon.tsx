import { SymbolView, type SymbolViewProps } from "expo-symbols";

import { type ColorName, useTheme } from "../../theme";

type SymbolNames = Extract<SymbolViewProps["name"], { ios?: unknown }>;

export type BaseIconProps = {
  /** An SF Symbol name for iOS and a Material Symbols name for Android, e.g. `{ ios: "chevron.right", android: "chevron_right" }`. */
  name: { ios: NonNullable<SymbolNames["ios"]>; android: NonNullable<SymbolNames["android"]> };
  /** In points. */
  size?: number;
  color?: ColorName;
  /** Announced by screen readers. Without one the icon is decorative and hidden from them. */
  accessibilityLabel?: string;
  testID?: string;
};

const DEFAULT_SIZE = 20;

export function BaseIcon({ name, size = DEFAULT_SIZE, color = "text", accessibilityLabel, testID }: BaseIconProps) {
  const { colors } = useTheme();
  const isDecorative = accessibilityLabel === undefined;

  return (
    <SymbolView
      name={name}
      size={size}
      tintColor={colors[color]}
      testID={testID}
      accessible={!isDecorative}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={isDecorative ? undefined : "image"}
      importantForAccessibility={isDecorative ? "no-hide-descendants" : "auto"}
    />
  );
}
