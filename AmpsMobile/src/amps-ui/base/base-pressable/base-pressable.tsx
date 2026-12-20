import { Pressable, type PressableProps, type StyleProp, StyleSheet, type ViewStyle } from "react-native";

export type BasePressableProps = Omit<PressableProps, "style"> & {
  style?: StyleProp<ViewStyle>;
};

const PRESSED_OPACITY = 0.75;
const DISABLED_OPACITY = 0.45;

/** A touch target with press feedback, announced as a button unless the caller gives another role. */
export function BasePressable({ accessibilityRole = "button", accessibilityState, disabled = false, style, ...rest }: BasePressableProps) {
  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityState={{ ...accessibilityState, disabled: Boolean(disabled) }}
      disabled={disabled}
      style={({ pressed }) => [pressed && styles.pressed, disabled && styles.disabled, style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: PRESSED_OPACITY,
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
});
