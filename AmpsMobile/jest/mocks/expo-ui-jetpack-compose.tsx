import { createContext, type ReactNode, type Ref, useContext, useEffect, useImperativeHandle, useState } from "react";
import { Pressable, Text as RNText, View } from "react-native";

type Children = { children?: ReactNode };
type Modifier = { contentDescription?: string; onVisibilityChanged?: (isVisible: boolean) => void };

// Lets the anchor field open the menu, as the real ExposedDropdownMenuBox does on tap.
const MenuBoxContext = createContext<{ expanded: boolean; onExpandedChange?: (expanded: boolean) => void }>({ expanded: false });

export function Host({ children }: Children) {
  return <View testID="expo-ui-host">{children}</View>;
}

export function ExposedDropdownMenuBox({ expanded, onExpandedChange, children }: Children & { expanded: boolean; onExpandedChange?: (expanded: boolean) => void }) {
  return <MenuBoxContext.Provider value={{ expanded, onExpandedChange }}>{children}</MenuBoxContext.Provider>;
}

export function ExposedDropdownMenu({ expanded, children }: Children & { expanded: boolean }) {
  return expanded ? <View accessibilityRole="menu">{children}</View> : null;
}

type FieldProps = Children & { ref?: Ref<{ setText(text: string): Promise<void> }>; enabled?: boolean; isError?: boolean; modifiers?: Modifier[] };

function OutlinedTextFieldBase({ ref, enabled = true, isError = false, modifiers = [], children }: FieldProps) {
  const [text, setText] = useState("");
  const { expanded, onExpandedChange } = useContext(MenuBoxContext);
  useImperativeHandle(ref, () => ({ setText: async (next: string) => setText(next) }));
  const label = modifiers.find((modifier) => modifier.contentDescription)?.contentDescription;
  const onVisible = modifiers.find((modifier) => modifier.onVisibilityChanged)?.onVisibilityChanged;
  // The mock field is on screen as soon as it mounts.
  useEffect(() => onVisible?.(true), [onVisible]);

  return (
    <Pressable
      accessibilityRole="combobox"
      accessibilityLabel={label}
      accessibilityValue={{ text }}
      accessibilityState={{ disabled: !enabled, expanded }}
      accessibilityHint={isError ? "error" : undefined}
      disabled={!enabled}
      onPress={() => onExpandedChange?.(!expanded)}
    >
      {text === "" ? children : null}
    </Pressable>
  );
}

const Slot = ({ children }: Children) => <>{children}</>;
const Hidden = (_props: Children) => null;

export const OutlinedTextField = Object.assign(OutlinedTextFieldBase, { Placeholder: Slot, TrailingIcon: Hidden });

function SelectableDropdownMenuItemBase({ selected, onClick, children }: Children & { selected: boolean; onClick?: () => void }) {
  return (
    <Pressable accessibilityRole="menuitem" accessibilityState={{ selected }} onPress={onClick}>
      {children}
    </Pressable>
  );
}

export const SelectableDropdownMenuItem = Object.assign(SelectableDropdownMenuItemBase, { Text: Slot, SelectedLeadingIcon: Hidden });

export function Text({ children }: Children) {
  return <RNText>{children}</RNText>;
}

export function Icon(_props: { source: unknown; size?: number }) {
  return null;
}

export const Shape = { RoundedCorner: (props: object) => ({ type: "roundedCorner", props }) };
