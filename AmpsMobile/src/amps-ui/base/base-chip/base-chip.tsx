import { Pressable, type PressableProps, type StyleProp, StyleSheet, type ViewStyle } from "react-native";

import { MIN_TOUCH_SIZE, RADIUS, SPACING, useTheme } from "../../theme";
import { BaseText } from "../base-text";

export type BaseChipProps = Omit<PressableProps, "children" | "style"> & {
  label: string;
  selected?: boolean;
  /** Turns the chip into a remove action: it shows a trailing "×" and pressing it calls onRemove instead of onPress. */
  onRemove?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function BaseChip({
  label,
  selected = false,
  onRemove,
  onPress,
  disabled = false,
  style,
  accessibilityLabel,
  ...rest
}: BaseChipProps) {
  const { colors } = useTheme();
  const isRemovable = onRemove !== undefined;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (isRemovable ? `Remove ${label}` : label)}
      accessibilityState={{ selected, disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={isRemovable ? onRemove : onPress}
      style={({ pressed }) => [
        styles.base,
        selected
          ? { backgroundColor: colors.primary, borderColor: colors.primary }
          : { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      <BaseText variant="caption" color={selected ? "onPrimary" : "text"} style={styles.label}>
        {isRemovable ? `${label}  ×` : label}
      </BaseText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.45,
  },
});
