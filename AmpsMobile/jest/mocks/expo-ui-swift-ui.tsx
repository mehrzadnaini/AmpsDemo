import { createContext, type ReactNode, useContext } from "react";
import { Pressable, Text as RNText, View } from "react-native";

type Children = { children?: ReactNode };
type Modifier = { accessibilityLabel?: string; accessibilityValue?: string; disabled?: boolean };

const MenuContext = createContext({ disabled: false });

function findModifier<K extends keyof Modifier>(modifiers: Modifier[], key: K): Modifier[K] {
  return modifiers.find((modifier) => key in modifier)?.[key];
}

export function Host({ children, colorScheme }: Children & { colorScheme?: string }) {
  return (
    <View testID="expo-ui-host" accessibilityHint={colorScheme}>
      {children}
    </View>
  );
}

// Lists every option as a pressable menu item, so tests can pick one without opening a native menu.
export function Menu({ label, modifiers = [], children }: Children & { label: ReactNode; modifiers?: Modifier[] }) {
  const isDisabled = findModifier(modifiers, "disabled") ?? false;

  return (
    <MenuContext.Provider value={{ disabled: isDisabled }}>
      <View
        accessible
        accessibilityRole="combobox"
        accessibilityLabel={findModifier(modifiers, "accessibilityLabel")}
        accessibilityValue={{ text: findModifier(modifiers, "accessibilityValue") }}
        accessibilityState={{ disabled: isDisabled }}
      >
        {label}
        {children}
      </View>
    </MenuContext.Provider>
  );
}

export function Button({ label, systemImage, onPress }: { label?: string; systemImage?: string; onPress?: () => void }) {
  const { disabled } = useContext(MenuContext);

  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityLabel={label}
      accessibilityState={{ selected: systemImage === "checkmark", disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      <RNText>{label}</RNText>
    </Pressable>
  );
}

export function HStack({ children, modifiers }: Children & { modifiers?: object[] }) {
  return <View testID="select-field" accessibilityHint={JSON.stringify(modifiers?.find((m) => "strokeBorder" in m))}>{children}</View>;
}

export function Text({ children }: Children) {
  return <RNText>{children}</RNText>;
}

export function Spacer() {
  return null;
}

export function Image(_props: { systemName?: string }) {
  return null;
}
