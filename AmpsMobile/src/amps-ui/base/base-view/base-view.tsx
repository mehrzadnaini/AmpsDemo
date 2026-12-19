import { View, type ViewProps } from "react-native";

import { useKeyboardVisible } from "../../hooks";
import { SPACING, type SpacingToken, useTheme } from "../../theme";

export type BaseViewBackground = "transparent" | "background" | "surface";

export type BaseViewProps = ViewProps & {
  background?: BaseViewBackground;
  padding?: SpacingToken;
  gap?: SpacingToken;
  row?: boolean;
  /** Hidden (not unmounted) while the keyboard is open, e.g. a logo that would push a form off screen. */
  hideWhenKeyboardVisible?: boolean;
};

export function BaseView({
  background = "transparent",
  padding,
  gap,
  row = false,
  hideWhenKeyboardVisible = false,
  style,
  ...rest
}: BaseViewProps) {
  const { colors } = useTheme();
  const isKeyboardVisible = useKeyboardVisible(hideWhenKeyboardVisible);

  return (
    <View
      style={[
        background !== "transparent" && { backgroundColor: colors[background] },
        padding !== undefined && { padding: SPACING[padding] },
        gap !== undefined && { gap: SPACING[gap] },
        row && { flexDirection: "row" },
        style,
        isKeyboardVisible && { display: "none" },
      ]}
      {...rest}
    />
  );
}
