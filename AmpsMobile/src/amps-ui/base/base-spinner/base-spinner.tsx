import { ActivityIndicator, type ActivityIndicatorProps } from "react-native";

import { type ColorName, useTheme } from "../../theme";

export type BaseSpinnerProps = Omit<ActivityIndicatorProps, "color"> & {
  /** Announced by screen readers: say what is loading ("Loading issues"). */
  accessibilityLabel: string;
  color?: ColorName;
};

export function BaseSpinner({ color = "textMuted", ...rest }: BaseSpinnerProps) {
  const { colors } = useTheme();

  return <ActivityIndicator color={colors[color]} {...rest} />;
}
