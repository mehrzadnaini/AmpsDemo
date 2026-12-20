import { Button, Host, HStack, Image, Menu, Spacer, Text } from "@expo/ui/swift-ui";
import {
  accessibilityLabel,
  accessibilityValue,
  background,
  disabled as disabledModifier,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  opacity,
  padding,
  shapes,
  strokeBorder,
} from "@expo/ui/swift-ui/modifiers";
import { StyleSheet } from "react-native";

import { MIN_TOUCH_SIZE, RADIUS, SPACING, TYPOGRAPHY, useTheme } from "../../theme";
import { BaseText } from "../base-text";
import { BaseView } from "../base-view";
import type { BaseSelectProps, BaseSelectValue } from "./types";

export type { BaseSelectOption, BaseSelectProps, BaseSelectValue } from "./types";

const DISABLED_OPACITY = 0.45;

/** A SwiftUI menu behind a full-width label drawn like BaseTextField; a menu picker would size itself to its text. */
export function BaseSelect<T extends BaseSelectValue>({
  label,
  placeholder,
  options,
  value,
  onChange,
  onClear,
  error,
  disabled = false,
}: BaseSelectProps<T>) {
  const { scheme, colors } = useTheme();
  const selected = options.find((option) => option.value === value);
  const shown = selected?.label ?? placeholder;

  return (
    <BaseView gap="xs">
      <BaseText variant="caption" color="textMuted">
        {label}
      </BaseText>
      <Host matchContents={{ vertical: true }} colorScheme={scheme} seedColor={colors.primary} style={styles.host}>
        <Menu
          label={
            <HStack
              spacing={SPACING.sm}
              modifiers={[
                padding({ horizontal: SPACING.md }),
                frame({ minHeight: MIN_TOUCH_SIZE }),
                frame({ maxWidth: Infinity }),
                background(colors.surface, shapes.roundedRectangle({ cornerRadius: RADIUS.md })),
                strokeBorder({
                  content: error ? colors.danger : colors.border,
                  shape: "roundedRectangle",
                  cornerRadius: RADIUS.md,
                }),
              ]}
            >
              <Text
                modifiers={[
                  font({ size: TYPOGRAPHY.body.fontSize }),
                  foregroundStyle(selected ? colors.text : colors.textMuted),
                  lineLimit(1),
                ]}
              >
                {shown}
              </Text>
              <Spacer />
              <Image systemName="chevron.up.chevron.down" size={TYPOGRAPHY.caption.fontSize} color={colors.textMuted} />
            </HStack>
          }
          modifiers={[
            accessibilityLabel(label),
            accessibilityValue(shown),
            disabledModifier(disabled),
            opacity(disabled ? DISABLED_OPACITY : 1),
          ]}
        >
          {onClear && <Button label={placeholder} systemImage={selected ? undefined : "checkmark"} onPress={onClear} />}
          {options.map((option) => (
            <Button
              key={option.value}
              label={option.label}
              systemImage={option.value === value ? "checkmark" : undefined}
              onPress={() => onChange(option.value)}
            />
          ))}
        </Menu>
      </Host>
      {error && (
        <BaseText variant="caption" color="danger" accessibilityRole="alert">
          {error}
        </BaseText>
      )}
    </BaseView>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: "stretch",
  },
});
