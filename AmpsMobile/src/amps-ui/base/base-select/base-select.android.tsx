import {
  ExposedDropdownMenu,
  ExposedDropdownMenuBox,
  Host,
  Icon,
  OutlinedTextField,
  SelectableDropdownMenuItem,
  Shape,
  Text,
  type TextFieldColors,
  type TextFieldRef,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth, menuAnchor, onVisibilityChanged, semantics } from "@expo/ui/jetpack-compose/modifiers";
import { useEffect, useRef, useState } from "react";
import { StyleSheet } from "react-native";

import { type ColorName, RADIUS, TYPOGRAPHY, useTheme } from "../../theme";
import { BaseText } from "../base-text";
import { BaseView } from "../base-view";
import type { BaseSelectProps, BaseSelectValue } from "./types";

export type { BaseSelectOption, BaseSelectProps, BaseSelectValue } from "./types";

const ARROW_ICON = require("./icons/keyboard-arrow-down.xml");
const CHECK_ICON = require("./icons/check.xml");
const ARROW_SIZE = 24;
const CHECK_SIZE = 20;
// Called rather than written as JSX: the field's shape prop takes the element this returns.
const FIELD_SHAPE = Shape.RoundedCorner({
  cornerRadii: { topStart: RADIUS.md, topEnd: RADIUS.md, bottomStart: RADIUS.md, bottomEnd: RADIUS.md },
});

function fieldColors(colors: Record<ColorName, string>): TextFieldColors {
  return {
    focusedTextColor: colors.text,
    unfocusedTextColor: colors.text,
    disabledTextColor: colors.text,
    errorTextColor: colors.text,
    focusedContainerColor: colors.surface,
    unfocusedContainerColor: colors.surface,
    disabledContainerColor: colors.surface,
    errorContainerColor: colors.surface,
    focusedIndicatorColor: colors.primary,
    unfocusedIndicatorColor: colors.border,
    disabledIndicatorColor: colors.border,
    errorIndicatorColor: colors.danger,
    focusedTrailingIconColor: colors.textMuted,
    unfocusedTrailingIconColor: colors.textMuted,
    disabledTrailingIconColor: colors.textMuted,
    errorTrailingIconColor: colors.danger,
    focusedPlaceholderColor: colors.textMuted,
    unfocusedPlaceholderColor: colors.textMuted,
    disabledPlaceholderColor: colors.textMuted,
    errorPlaceholderColor: colors.textMuted,
  };
}

/** Material 3's exposed dropdown with an outlined, read-only field, styled to match BaseTextField. */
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
  const [isExpanded, setExpanded] = useState(false);
  const [isVisible, setVisible] = useState(false);
  const fieldRef = useRef<TextFieldRef>(null);
  const selectedLabel = options.find((option) => option.value === value)?.label ?? "";
  const menuItemColors = { textColor: colors.text, selectedTextColor: colors.text, containerColor: "transparent", selectedContainerColor: colors.surface };

  // The anchor field is uncontrolled, so its text is set imperatively once it's on screen.
  useEffect(() => {
    if (isVisible) void fieldRef.current?.setText(selectedLabel);
  }, [selectedLabel, isVisible]);

  return (
    <BaseView gap="xs">
      <BaseText variant="caption" color="textMuted">
        {label}
      </BaseText>
      <Host matchContents={{ vertical: true }} colorScheme={scheme} seedColor={colors.primary} style={[styles.host, disabled && styles.disabled]}>
        <ExposedDropdownMenuBox expanded={isExpanded} onExpandedChange={disabled ? undefined : setExpanded}>
          <OutlinedTextField
            ref={fieldRef}
            readOnly
            singleLine
            enabled={!disabled}
            isError={Boolean(error)}
            colors={fieldColors(colors)}
            shape={FIELD_SHAPE}
            textStyle={{ fontSize: TYPOGRAPHY.body.fontSize, lineHeight: TYPOGRAPHY.body.lineHeight, color: colors.text }}
            modifiers={[menuAnchor(), fillMaxWidth(), onVisibilityChanged(setVisible), semantics({ contentDescription: label })]}
          >
            <OutlinedTextField.Placeholder>
              <Text>{placeholder}</Text>
            </OutlinedTextField.Placeholder>
            <OutlinedTextField.TrailingIcon>
              <Icon source={ARROW_ICON} size={ARROW_SIZE} />
            </OutlinedTextField.TrailingIcon>
          </OutlinedTextField>
          <ExposedDropdownMenu expanded={isExpanded} onDismissRequest={() => setExpanded(false)} containerColor={colors.background}>
            {onClear && (
              <SelectableDropdownMenuItem
                selected={selectedLabel === ""}
                colors={menuItemColors}
                onClick={() => {
                  onClear();
                  setExpanded(false);
                }}
              >
                <SelectableDropdownMenuItem.Text>
                  <Text>{placeholder}</Text>
                </SelectableDropdownMenuItem.Text>
                <SelectableDropdownMenuItem.SelectedLeadingIcon>
                  <Icon source={CHECK_ICON} size={CHECK_SIZE} />
                </SelectableDropdownMenuItem.SelectedLeadingIcon>
              </SelectableDropdownMenuItem>
            )}
            {options.map((option) => (
              <SelectableDropdownMenuItem
                key={option.value}
                selected={option.value === value}
                colors={menuItemColors}
                onClick={() => {
                  onChange(option.value);
                  setExpanded(false);
                }}
              >
                <SelectableDropdownMenuItem.Text>
                  <Text>{option.label}</Text>
                </SelectableDropdownMenuItem.Text>
                <SelectableDropdownMenuItem.SelectedLeadingIcon>
                  <Icon source={CHECK_ICON} size={CHECK_SIZE} />
                </SelectableDropdownMenuItem.SelectedLeadingIcon>
              </SelectableDropdownMenuItem>
            ))}
          </ExposedDropdownMenu>
        </ExposedDropdownMenuBox>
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
  disabled: {
    opacity: 0.45,
  },
});
