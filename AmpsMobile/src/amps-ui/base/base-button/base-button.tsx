import { ActivityIndicator, Pressable, type PressableProps, type StyleProp, StyleSheet, type ViewStyle } from "react-native";

import { type ColorName, MIN_TOUCH_SIZE, RADIUS, SPACING, useTheme } from "../../theme";

import { BaseText } from "../base-text";

export type BaseButtonVariant = "primary" | "secondary" | "danger";

export type BaseButtonProps = Omit<PressableProps, "children" | "style"> & {
  title: string;
  variant?: BaseButtonVariant;
  /** Shows a spinner and blocks presses. */
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const VARIANT_COLORS: Record<BaseButtonVariant, { background: ColorName | null; text: ColorName; border: ColorName | null }> = {
  primary: { background: "primary", text: "onPrimary", border: null },
  secondary: { background: null, text: "text", border: "border" },
  danger: { background: "danger", text: "onDanger", border: null },
};

export function BaseButton({
  title,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
  ...rest
}: BaseButtonProps) {
  const { colors } = useTheme();
  const palette = VARIANT_COLORS[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        palette.background && { backgroundColor: colors[palette.background] },
        palette.border && { borderWidth: StyleSheet.hairlineWidth, borderColor: colors[palette.border] },
        pressed && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={colors[palette.text]} />
      ) : (
        <BaseText variant="body" color={palette.text} style={styles.title}>
          {title}
        </BaseText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_SIZE,
    minWidth: MIN_TOUCH_SIZE,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  title: {
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.45,
  },
});
