import { StyleSheet } from "react-native";
import { KeyboardAwareScrollView, type KeyboardAwareScrollViewProps } from "react-native-keyboard-controller";

import { SPACING, type SpacingToken, useTheme } from "../../theme";
import type { BaseViewBackground } from "../base-view";

export type BaseScrollViewProps = Omit<KeyboardAwareScrollViewProps, "ScrollViewComponent" | "mode"> & {
  background?: BaseViewBackground;
  padding?: SpacingToken;
  gap?: SpacingToken;
  verticalAlign?: "top" | "center";
};

export function BaseScrollView({
  background = "transparent",
  padding,
  gap,
  verticalAlign = "top",
  keyboardShouldPersistTaps = "handled",
  bottomOffset = SPACING.lg,
  style,
  contentContainerStyle,
  ...rest
}: BaseScrollViewProps) {
  const { colors } = useTheme();

  return (
    <KeyboardAwareScrollView
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      bottomOffset={bottomOffset}
      style={[background !== "transparent" && { backgroundColor: colors[background] }, style]}
      contentContainerStyle={[
        styles.content,
        padding !== undefined && { padding: SPACING[padding] },
        gap !== undefined && { gap: SPACING[gap] },
        verticalAlign === "center" && styles.centered,
        contentContainerStyle,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
  },
  centered: {
    justifyContent: "center",
  },
});
