import type { Ref } from "react";
import { StyleSheet, TextInput, type TextInputInstance, type TextInputProps } from "react-native";

import { MIN_TOUCH_SIZE, RADIUS, SPACING, TYPOGRAPHY, useTheme } from "../../theme";
import { BaseText } from "../base-text";
import { BaseView } from "../base-view";

export type BaseTextFieldRef = TextInputInstance;

export type BaseTextFieldProps = TextInputProps & {
  ref?: Ref<BaseTextFieldRef>;
  label: string;
  error?: string;
};

export function BaseTextField({ label, error, style, accessibilityLabel, editable = true, ...rest }: BaseTextFieldProps) {
  const { colors } = useTheme();
  const hasError = Boolean(error);

  return (
    <BaseView gap="xs">
      <BaseText variant="caption" color="textMuted">
        {label}
      </BaseText>
      <TextInput
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: !editable }}
        editable={editable}
        placeholderTextColor={colors.textMuted}
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.surface,
            borderColor: hasError ? colors.danger : colors.border,
          },
          !editable && styles.disabled,
          style,
        ]}
        {...rest}
      />
      {hasError && (
        <BaseText variant="caption" color="danger" accessibilityRole="alert">
          {error}
        </BaseText>
      )}
    </BaseView>
  );
}

const styles = StyleSheet.create({
  input: {
    ...TYPOGRAPHY.body,
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  disabled: {
    opacity: 0.45,
  },
});
