import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

type HostProps = { children: ReactNode; colorScheme?: string };
type SwitchProps = { label: string; value: boolean; onValueChange: (value: boolean) => void; disabled?: boolean };

export function Host({ children, colorScheme }: HostProps) {
  return (
    <View testID="expo-ui-host" accessibilityHint={colorScheme}>
      {children}
    </View>
  );
}

export function Switch({ label, value, onValueChange, disabled = false }: SwitchProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
    >
      <Text>{label}</Text>
    </Pressable>
  );
}
